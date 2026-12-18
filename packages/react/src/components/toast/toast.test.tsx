import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Toast, Toaster } from "./index.tsx";

test("the toaster is a region of its own, named in the page's language", () => {
  expect(renderToStaticMarkup(<Toaster label="Notifications">page</Toaster>)).toBe(
    'page<section class="ink-toaster" aria-label="Notifications"></section>',
  );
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
