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

test.each([
  ["visually-hidden.css", "clip-path: inset(50%)"],
  ["current.css", "border-inline-start: 3px double Highlight"],
])("a standalone sheet and a bundle each include %s once", (file, declaration) => {
  const shared = `@import "../../${file}";`;
  const first = `${shared}\n.a { margin: 0; }`;
  const second = `${shared}\n.b { display: block; }`;
  for (const css of [
    componentLayer(first),
    componentLayer(second),
    componentLayer(first, second),
  ]) {
    expect(css.split(declaration)).toHaveLength(2);
    expect(css).not.toContain("@import");
  }
});
