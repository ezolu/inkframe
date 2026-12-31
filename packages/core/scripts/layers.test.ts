import { expect, test } from "vite-plus/test";
import { componentLayer, inLayer } from "./layers.ts";

test("styles join a layer that an app's own utilities come after", () => {
  expect(inLayer("components", ".a {\n  color: red;\n}\n")).toBe(
    `@layer theme, base, components, utilities;

@layer components {
  .a {
    color: red;
  }
}
`,
  );
});

test.each([`@import "other.css";`, `@layer late {\n}\n`])("styles cannot hold %s", (css) => {
  expect(() => inLayer("components", css)).toThrow(/cannot hold/);
});

test("a standalone sheet keeps the hidden labels that the full bundle shares", () => {
  const text = '@import "../../visually-hidden.css";\n.ink-text { margin: 0; }';
  const spinner = '@import "../../visually-hidden.css";\n.ink-spinner { display: block; }';
  expect(componentLayer(text)).toContain(".ink-text[data-visually-hidden]");
  expect(componentLayer(spinner)).toContain(".ink-spinner-label");
  const bundle = componentLayer(text, spinner);
  expect(bundle.match(/clip-path: inset\(50%\)/g)).toHaveLength(1);
  expect(bundle).not.toContain("@import");
});
