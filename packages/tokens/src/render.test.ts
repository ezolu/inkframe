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
  { name: "motion", tailwind: null, tokens: { feedback: { use: "Feedback", value: "150ms" } } },
];

test("a themed token has its light value, and its dark one where the system is dark", () => {
  expect(renderCss(source)).toBe(`:root {
  --ink-color-primary: #111111;
  --ink-motion-feedback: 150ms;
}

@media (prefers-color-scheme: dark) {
  :root {
    --ink-color-primary: #eeeeee;
  }
}
`);
});

test("TypeScript gives each token its custom property and its values", () => {
  expect(renderTypeScript(source)).toContain(
    `"color-primary": { property: "--ink-color-primary", light: "#111111", dark: "#eeeeee" }`,
  );
  expect(renderTypeScript(source)).toContain(
    `"motion-feedback": { property: "--ink-motion-feedback", light: "150ms", dark: "150ms" }`,
  );
});

// Each output is read back here as its own reader would, then held against the others.
test("the CSS, the Tailwind theme and the TypeScript definitions agree", async () => {
  const groups = readTokens();
  const [light = "", dark = ""] = renderCss(groups).split("@media");
  const inLight = declarations(light);
  const inDark = { ...inLight, ...declarations(dark) };

  const properties = Object.values(tokens).map(({ property }) => property);
  expect(Object.keys(inLight)).toEqual(properties);
  expect(Object.keys(inDark)).toEqual(properties);
  for (const token of Object.values(tokens)) {
    expect([inLight[token.property], inDark[token.property]]).toEqual([token.light, token.dark]);
  }

  const tailwind = await compile(`${renderTailwind(groups)}@tailwind utilities;`);
  const css = tailwind.build(["bg-primary", "text-primary-foreground", "rounded-pill", "h-touch"]);
  const used = [...css.matchAll(/var\((--ink-[\w-]+)\)/g)].map((found) => found[1]);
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
