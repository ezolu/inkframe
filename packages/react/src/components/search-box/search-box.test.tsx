import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { SearchBox } from "./index.tsx";

test("a search box is a named search input with a magnifier the reader skips", () => {
  const html = renderToStaticMarkup(<SearchBox aria-label="Search members" name="q" />);
  expect(html).toMatch(/^<label class="ink-search-box"><svg[^>]*aria-hidden="true"/);
  expect(html).toMatch(/<input[^>]*type="search"/);
  expect(html).toMatch(/name="q"/);
  expect(html).toMatch(/aria-label="Search members"/);
  expect(html).toMatch(/class="ink-input"/);
});
