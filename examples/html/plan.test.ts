// The HTML plan page is plain HTML, which needs no build, so it writes out the
// made-up billing that the React page reads from app/billing.json. They agree.
import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";
import billing from "../app/billing.json" with { type: "json" };

const page = readFileSync(new URL("plan.html", import.meta.url), "utf8");
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

test("the HTML plan page shows the billing that the React one reads", () => {
  const [cards = "", table = ""] = page.split('aria-label="Invoices"');
  const current = [...cards.matchAll(/<li\s[^>]*aria-current="true"[^>]*>(.*?)<\/li>/gs)];
  expect(current).toHaveLength(1);
  expect(text(current[0]![1]!)).toContain(`${billing.plan} ${billing.next.amount} a month`);
  expect(text(current[0]![1]!)).toContain("Current");
  expect(text(cards)).toContain(`Next payment ${billing.next.amount} ${billing.next.date}`);
  const rows = [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, row]) => text(row!));
  expect(rows.slice(1)).toEqual(
    billing.invoices.map(({ date, amount }) => `${date} ${amount} Paid`),
  );
});
