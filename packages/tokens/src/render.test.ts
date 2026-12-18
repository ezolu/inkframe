import { compile } from "tailwindcss";
import { expect, test } from "vite-plus/test";
import { tokens } from "../generated/tokens.ts";
import { readTokens, type TokenGroup } from "./read.ts";
import { renderCss, renderTailwind, renderTypeScript } from "./render.ts";

const source: TokenGroup[] = [
  {
    name: "color",
    tailwind: "color",
    tokens: { primary: { use: "The main action", light: "#111111", dark: "#eeeeee" } },
  },
  {
    name: "motion",
    tailwind: null,
    tokens: { feedback: { use: "Feedback", value: "150ms", reduced: "0ms" } },
  },
];

test("a themed token follows the system until Light or Dark is chosen", () => {
  expect(renderCss(source)).toBe(`:root {
  --ink-color-primary: #111111;
  --ink-motion-feedback: 150ms;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-ink-appearance="light"]) {
    --ink-color-primary: #eeeeee;
  }
}

:root[data-ink-appearance="dark"] {
  --ink-color-primary: #eeeeee;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --ink-motion-feedback: 0ms;
  }
}
`);
});

test("every timing stops for a person who asks for less motion", () => {
  const motion = readTokens().find(({ name }) => name === "motion")!;

  const reduced = Object.values(motion.tokens).map((token) => "reduced" in token && token.reduced);
  expect(reduced.length).toBeGreaterThan(0);
  for (const each of reduced) expect(each).toBe("0ms");
});

test("Tailwind's dark: utilities follow the choice as well", async () => {
  const tailwind = await compile(`${renderTailwind(source)}@tailwind utilities;`);
  const css = tailwind.build(["dark:underline"]).replace(/\s+/g, " ");

  expect(css).toContain(
    `:where(:root[data-ink-appearance="dark"], :root[data-ink-appearance="dark"] *) { text-decoration-line: underline; }`,
  );
  expect(css).toContain(`@media (prefers-color-scheme: dark) {`);
  expect(css).toContain(`:root:not([data-ink-appearance="light"]) *`);
});

test("TypeScript gives each token its custom property and its values", () => {
  expect(renderTypeScript(source)).toContain(
    `"color-primary": { property: "--ink-color-primary", light: "#111111", dark: "#eeeeee" }`,
  );
  expect(renderTypeScript(source)).toContain(
    `"motion-feedback": { property: "--ink-motion-feedback", light: "150ms", dark: "150ms", reduced: "0ms" }`,
  );
});

// Each output is read back here as its own reader would, then held against the others.
test("the CSS, the Tailwind theme and the TypeScript definitions agree", async () => {
  const groups = readTokens();
  const css = renderCss(groups);
  const [light = "", bySystem = "", byChoice = "", stilled = ""] = css.split(/\n\n/);
  const inLight = declarations(light);
  const inDark = { ...inLight, ...declarations(bySystem) };
  expect(declarations(byChoice)).toEqual(declarations(bySystem));

  const properties = Object.values(tokens).map(({ property }) => property);
  expect(Object.keys(inLight)).toEqual(properties);
  expect(Object.keys(inDark)).toEqual(properties);
  for (const token of Object.values(tokens)) {
    expect([inLight[token.property], inDark[token.property]]).toEqual([token.light, token.dark]);
    expect(declarations(stilled)[token.property]).toBe(
      "reduced" in token ? token.reduced : undefined,
    );
  }

  const tailwind = await compile(`${renderTailwind(groups)}@tailwind utilities;`);
  const utilities = tailwind.build([
    "bg-primary",
    "text-primary-foreground",
    "rounded-pill",
    "h-touch",
  ]);
  const used = [...utilities.matchAll(/var\((--ink-[\w-]+)\)/g)].map((found) => found[1]);
  expect(new Set(used)).toEqual(
    new Set([
      "--ink-color-primary",
      "--ink-color-primary-foreground",
      "--ink-radius-pill",
      "--ink-size-touch",
    ]),
  );

  const mapped = [...renderTailwind(groups).matchAll(/var\((--ink-[\w-]+)\)/g)];
  const unmapped = new Set(groups.filter((group) => group.tailwind === null).map((g) => g.name));
  expect(mapped.map((found) => found[1])).toEqual(
    properties.filter((property) => !unmapped.has(property.split("-")[3] ?? "")),
  );
});

function declarations(css: string): Record<string, string> {
  return Object.fromEntries([...css.matchAll(/(--[\w-]+): (.+);/g)].map((m) => [m[1], m[2]]));
}
