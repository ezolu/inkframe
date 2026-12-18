import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Alert } from "./index.tsx";

test("success and information wait their turn; warnings and errors break in", () => {
  expect(renderToStaticMarkup(<Alert status="success" title="Saved" />)).toContain('role="status"');
  expect(renderToStaticMarkup(<Alert status="information" title="Note" />)).toContain(
    'role="status"',
  );
  expect(renderToStaticMarkup(<Alert status="warning" title="Careful" />)).toContain(
    'role="alert"',
  );
  expect(renderToStaticMarkup(<Alert status="error" title="Failed" />)).toContain('role="alert"');
});

test("each status has its own icon beside the words", () => {
  const icons = (["success", "information", "warning", "error"] as const).map((status) => {
    const html = renderToStaticMarkup(<Alert status={status} title="Words" />);
    expect(html).toContain(`data-status="${status}"`);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("Words");
    return html.match(/<svg[^]*?<\/svg>/)![0];
  });
  expect(new Set(icons).size).toBe(4);
});

test("an alert has its title, its text and what to do next", () => {
  const html = renderToStaticMarkup(
    <Alert status="error" title="Payment failed" action={<a href="#card">Update card</a>}>
      The card was declined.
    </Alert>,
  );
  expect(html).toContain('<p class="ink-alert-title">Payment failed</p>');
  expect(html).toContain('<div class="ink-alert-text">The card was declined.</div>');
  expect(html).toContain('<div class="ink-alert-action"><a href="#card">Update card</a></div>');
});

test("an app's own class is added to the alert's", () => {
  expect(renderToStaticMarkup(<Alert status="success" title="Saved" className="mt-4" />)).toContain(
    'class="ink-alert mt-4"',
  );
});
