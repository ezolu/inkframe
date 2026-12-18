import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { CopyButton } from "./index.tsx";

test("a copy button is a named icon button, with a tick for when it has copied", () => {
  const html = renderToStaticMarkup(<CopyButton value="npm install" aria-label="Copy command" />);
  expect(html).toMatch(/^<button[^>]*aria-label="Copy command"/);
  expect(html).toContain('class="ink-button ink-icon-button ink-copy-button"');
  expect(html).toContain('class="ink-icon ink-copy-button-copy"');
  expect(html).toContain('class="ink-icon ink-copy-button-done"');
  // The value is copied by the click, not written into the page.
  expect(html).not.toContain("npm install");
});
