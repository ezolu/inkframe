import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";
import { componentsWith } from "../../../scripts/component-folders.ts";

const read = (file: string) => readFileSync(new URL(`generated/${file}`, import.meta.url), "utf8");

/**
 * A selector without what is in brackets, such as the list in :not(a, b). What
 * :where(.ink-stack) asks for is as needed as without the :where().
 */
function outside(selector: string): string {
  const shorter = selector.replace(/:where\((\.[\w-]+)[^()]*\)/g, "$1").replace(/\([^()]*\)/g, "");
  return shorter === selector ? selector : outside(shorter);
}

// An app adds InkFrame beside styles of its own. What styles a whole page is in
// base.css, which an app loads only if it wants it.
test("InkFrame's styles touch no element that does not carry one of its classes", () => {
  // A step of an animation, such as "to", is not an element.
  const css = read("inkframe.css")
    .replace(/\/\*.*?\*\//gs, "")
    .replace(/@keyframes ink-[\w-]+ \{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
  const selectors = [...css.matchAll(/(?<=[{};]\s*)([^@{};\s][^{};]*)\{/g)].flatMap((found) =>
    outside(found[1]!)
      .split(",")
      .map((selector) => selector.trim()),
  );

  expect(selectors).toContain(".ink-button");
  expect(
    selectors.filter((selector) => !selector.startsWith(".ink-") && !selector.startsWith(":root")),
  ).toEqual([]);
});

test("on the page itself a component sets only how far it scrolls past what has focus, and that it stops behind a dialog", () => {
  const css = read("inkframe.css").replace(/\/\*.*?\*\//gs, "");
  const ofTheLayouts = [...css.matchAll(/:root:has\([^{]*\{([^}]*)\}/g)].flatMap((found) =>
    [...found[1]!.matchAll(/^\s*([\w-]+):/gm)].map((property) => property[1]),
  );

  expect([...new Set(ofTheLayouts)]).toEqual(["scroll-padding-block", "overflow"]);
});

// An app's router may write it out, as React does with aria-current={false}.
test("a link is not shown as the current one when it says that it is not", () => {
  const css = read("inkframe.css");

  expect(css).toContain("[aria-current]");
  expect(css.replaceAll('[aria-current]:not([aria-current="false"])', "")).not.toContain(
    "[aria-current",
  );
});

// A layout that is a whole page says in its own page.css what it asks of the page.
const components = new URL("components/", import.meta.url);
const wholePages = componentsWith("style.css", components).filter((name) =>
  readFileSync(new URL(`${name}/style.css`, components), "utf8").includes("min-height: 100dvh"),
);

test.each(wholePages)("with base.css the %s goes up to the edges of the window", (name) => {
  const [, page] = read("base.css").split(`body:has(.ink-${name}) {`);

  expect(page).toMatch(/^\s*margin: 0;\s*padding: 0;/);
});

test("on the page itself the tokens are all that is set", () => {
  const css = read("tokens.css");
  const properties = [...css.matchAll(/^\s*([\w-]+): /gm)].map((found) => found[1]!);

  expect(properties.filter((property) => !property.startsWith("--ink-"))).toEqual([]);
});
