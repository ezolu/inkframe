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
  const button = /<button[^>]*>([^]*?)<\/button>/.exec(html)!;
  expect(button[0]).toMatch(/aria-haspopup="dialog"/);
  expect(button[0]).toContain('aria-expanded="false"');
  expect(button[1]!.replace(/<[^>]+>/g, "")).toBe("StatusPaid");
  const panelId = /popovertarget="([^"]+)"/i.exec(button[0])![1];
  // A dialog, which a phone opens as a sheet over the page.
  expect(html).toMatch(new RegExp(`<dialog[^>]* id="${panelId}"[^>]* popover="auto"`));
  expect(html).not.toMatch(/<dialog[^>]* open/);
  expect(html).toMatch(/<legend[^>]*>Status<\/legend>/);
  expect(html).toMatch(/<input type="radio"[^>]*name="status" checked="" value="paid"/);
});

test("with the first choice, it filters nothing and does not say it does", () => {
  const html = renderToStaticMarkup(
    <FilterPill label="Status" name="status" options={options} value="" />,
  );
  expect(html).not.toMatch(/data-active/);
  expect(/<button[^>]*>([^]*?)<\/button>/.exec(html)![1]!.replace(/<[^>]+>/g, "")).toBe(
    "StatusAll",
  );
  expect(html).toMatch(/<input type="radio"[^>]*name="status" checked="" value=""/);
});
