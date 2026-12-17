import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Code } from "./index.tsx";

test("an app's own class and attributes are added to the code's", () => {
  expect(
    renderToStaticMarkup(
      <Code className="mb-4" id="key">
        orders:read
      </Code>,
    ),
  ).toBe('<code id="key" class="ink-code mb-4">orders:read</code>');
});
