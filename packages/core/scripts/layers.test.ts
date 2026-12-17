import { expect, test } from "vite-plus/test";
import { inLayer } from "./layers.ts";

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
