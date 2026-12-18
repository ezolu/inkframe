import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { ErrorState } from "./index.tsx";

test("an error state breaks in, and offers to try again", () => {
  const html = renderToStaticMarkup(
    <ErrorState title="Members could not be loaded" action={<button>Try again</button>}>
      The server did not answer.
    </ErrorState>,
  );
  expect(html).toMatch(/^<div role="alert" class="ink-error-state">/);
  expect(html).toMatch(
    /<h2 class="ink-heading" data-size="section">Members could not be loaded<\/h2>/,
  );
  expect(html).toMatch(/<button>Try again<\/button>/);
});
