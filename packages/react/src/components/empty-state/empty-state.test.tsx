import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { EmptyState } from "./index.tsx";

test("an empty state has a heading, what to do and the action that does it", () => {
  const html = renderToStaticMarkup(
    <EmptyState kind="no-results" title="No members match" action={<button>Clear</button>}>
      Try another name.
    </EmptyState>,
  );
  expect(html).toContain('data-kind="no-results"');
  expect(html).not.toContain("role=");
  expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
  expect(html).toMatch(
    /<h2[^>]*>No members match<\/h2>[^]*<p[^>]*>Try another name\.<\/p>[^]*<button>Clear<\/button>/,
  );
});
