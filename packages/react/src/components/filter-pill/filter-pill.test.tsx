import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { FilterPill } from "./index.tsx";

const options = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
];

test("a filter pill shows its label and current value, and opens a panel of choices", () => {
  const html = renderToStaticMarkup(
    <FilterPill label="Status" name="status" options={options} value="paid" />,
  );
  expect(html).toMatch(/<button[^>]*class="ink-filter-pill"[^>]*data-active=""/);
  expect(html).toMatch(/aria-haspopup="dialog"/);
  expect(html).toMatch(
    /<span class="ink-filter-pill-label">Status<\/span><span class="ink-filter-pill-value">Paid<\/span>/,
  );
  expect(html).toMatch(/class="ink-popover ink-filter-pill-panel"/);
  expect(html).toMatch(/<input type="radio"[^>]*name="status" checked="" value="paid"/);
});

test("with the first choice, it filters nothing and does not say it does", () => {
  const html = renderToStaticMarkup(
    <FilterPill label="Status" name="status" options={options} value="" />,
  );
  expect(html).not.toMatch(/data-active/);
  expect(html).toMatch(/<span class="ink-filter-pill-value">All<\/span>/);
});
