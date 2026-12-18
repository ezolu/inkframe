import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { EmptyState } from "./index.tsx";

test("an empty state has a heading, what to do and the action that does it", () => {
  const html = renderToStaticMarkup(
    <EmptyState kind="no-results" title="No members match" action={<button>Clear</button>}>
      Try another name.
    </EmptyState>,
  );
  expect(html).toMatch(/^<div class="ink-empty-state" data-kind="no-results">/);
  expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
  expect(html).toMatch(/<h2 class="ink-heading" data-size="section">No members match<\/h2>/);
  expect(html).toMatch(/<p class="ink-text">Try another name.<\/p>/);
  expect(html).toMatch(/<button>Clear<\/button><\/div><\/div>$/);
});
