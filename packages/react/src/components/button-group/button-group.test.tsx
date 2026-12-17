import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { ButtonGroup } from "./index.tsx";

test("a group has a name, and an app's own class beside its own", () => {
  const html = renderToStaticMarkup(<ButtonGroup aria-label="Page" className="mt-4" />);

  expect(html).toContain('role="group"');
  expect(html).toContain('aria-label="Page"');
  expect(html).toContain('class="ink-button-group mt-4"');
});

// The type check fails here once a name can be left out.
test("a group without a name does not compile", () => {
  // @ts-expect-error It has neither aria-label nor aria-labelledby.
  expect(renderToStaticMarkup(<ButtonGroup />)).not.toContain("aria-label");
});
