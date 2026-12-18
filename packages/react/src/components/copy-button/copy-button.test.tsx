import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { CopyButton } from "./index.tsx";

test("a copy button is a named button, whose icons say nothing of their own", () => {
  const html = renderToStaticMarkup(<CopyButton value="npm install" aria-label="Copy command" />);
  expect(html).toMatch(/^<button[^>]*type="button"[^>]*aria-label="Copy command"/);
  const icons = html.match(/<svg[^>]*>/g)!;
  expect(icons).toHaveLength(2);
  for (const icon of icons) expect(icon).toContain('aria-hidden="true"');
  // The value is copied by the click, not written into the page.
  expect(html).not.toContain("npm install");
});
