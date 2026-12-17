import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";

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

test("on the page itself they set only tokens", () => {
  const css = read("tokens.css");
  const properties = [...css.matchAll(/^\s*([\w-]+): /gm)].map((found) => found[1]!);

  expect(properties.filter((property) => !property.startsWith("--ink-"))).toEqual([]);
});
