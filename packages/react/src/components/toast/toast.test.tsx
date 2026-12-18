import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Toast, Toaster } from "./index.tsx";

test("on a server the toaster is left to the browser, which can move it into a dialog", () => {
  expect(renderToStaticMarkup(<Toaster label="Notifications">page</Toaster>)).toBe("page");
});

test("a toast has its icon, its words, its action and a way to dismiss it", () => {
  const html = renderToStaticMarkup(
    <Toast
      status="success"
      title="Page deleted"
      text="It is in the bin for 30 days."
      action={{ label: "Undo", onClick: () => {} }}
      dismissLabel="Dismiss"
      onDismiss={() => {}}
    />,
  );
  expect(html).toMatch(/^<div class="ink-toast" data-status="success"><svg/);
  expect(html).toContain('<p class="ink-toast-title">Page deleted</p>');
  expect(html).toContain('<p class="ink-toast-text">It is in the bin for 30 days.</p>');
  expect(html).toMatch(/class="ink-button ink-toast-action"[^>]*>Undo</);
  expect(html).toMatch(
    /aria-label="Dismiss"[^>]*class="ink-button ink-icon-button ink-toast-dismiss"/,
  );
  // Nothing of it is a live region: it is said once, by announce.
  expect(html).not.toContain("role=");
});
