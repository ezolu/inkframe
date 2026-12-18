import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Table } from "./index.tsx";

test("a table scrolls in a region named after it, which the keyboard can reach", () => {
  const html = renderToStaticMarkup(
    <Table aria-label="Members" density="compact">
      <tbody />
    </Table>,
  );
  expect(html).toBe(
    '<div class="ink-table-scroll" role="region" tabindex="0" aria-label="Members"><table class="ink-table" data-density="compact"><tbody></tbody></table></div>',
  );
});
