import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { IconButton } from "./index.tsx";

test("an icon button is quiet unless it is told otherwise", () => {
  expect(renderToStaticMarkup(<IconButton aria-label="Edit" />)).toContain('data-variant="quiet"');
  expect(renderToStaticMarkup(<IconButton aria-label="Add" variant="primary" />)).toContain(
    'data-variant="primary"',
  );
});

// The type check fails here once a name can be left out.
test("an icon button without a name does not compile", () => {
  // @ts-expect-error It has neither aria-label nor aria-labelledby.
  expect(renderToStaticMarkup(<IconButton />)).not.toContain("aria-label");
  expect(renderToStaticMarkup(<IconButton aria-labelledby="note" />)).toContain(
    'aria-labelledby="note"',
  );
});
