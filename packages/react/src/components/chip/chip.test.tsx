import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Chip, ChipList } from "./index.tsx";

test("chips side by side are a list, which Safari still reads as one", () => {
  const html = renderToStaticMarkup(
    <ChipList aria-label="Topics">
      <li>
        <Chip>Billing</Chip>
      </li>
      <li>
        <Chip>Support</Chip>
      </li>
    </ChipList>,
  );
  expect(html).toMatch(/^<ul role="list"[^>]* aria-label="Topics"/);
  expect(
    html
      .replace(/<[^>]+>/g, " ")
      .trim()
      .split(/\s+/),
  ).toEqual(["Billing", "Support"]);
});

test("a chip may be a link, with the app's own class and attributes", () => {
  const html = renderToStaticMarkup(
    <Chip render={<a href="/topics/billing" />} className="mt-4" title="Billing">
      Billing
    </Chip>,
  );
  expect(html).toMatch(/^<a[^>]* href="\/topics\/billing"[^>]*>Billing<\/a>$/);
  expect(html).toMatch(/class="[^"]*\bmt-4\b/);
  expect(html).toContain('title="Billing"');
});
