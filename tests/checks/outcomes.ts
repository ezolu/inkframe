import { expect, type Page } from "@playwright/test";
import type { Outcome } from "../../examples/component-record.ts";
import { openExample } from "../support/example.ts";
import { find, perform } from "../support/steps.ts";
import type { Check } from "./index.ts";

export const outcomesCheck: Check = async (page, record, version) => {
  const { name, keyboard, pointer = [] } = record;
  for (const { keys, from, after = [], does, then, example, size } of keyboard) {
    await openExample(page, name, version, { example, size });
    await perform(page, [...after, ...(from ? [{ focus: from }] : [])]);
    await expectOutcome(page, then, `${keys}: ${does}`, [{ press: keys }]);
  }
  for (const { click, after = [], does, then, example, size } of pointer) {
    await openExample(page, name, version, { example, size });
    await perform(page, after);
    await expectOutcome(page, then, `A click on ${click.name}: ${does}`, [{ click }]);
  }
};

async function expectOutcome(
  page: Page,
  { focus, event, tree }: Outcome,
  says: string,
  steps: Parameters<typeof perform>[1],
): Promise<void> {
  if (event) await count(page, event);
  await perform(page, steps);
  // Some browsers then have the focus on the page itself, and others on their own buttons.
  if (focus === "nothing") await expect(page.locator(":focus:not(body)"), says).toHaveCount(0);
  else if (focus) await expect(find(page, focus), says).toBeFocused();
  if (event) await expect.poll(() => counted(page), says).toBe(1);
  if (tree) await expect(page.locator("body"), says).toMatchAriaSnapshot(tree);
}

async function count(page: Page, event: string): Promise<void> {
  await page.evaluate((type) => {
    document.documentElement.dataset.events = "0";
    const add = () => {
      const { dataset } = document.documentElement;
      dataset.events = String(Number(dataset.events) + 1);
    };
    document.addEventListener(type, add, { capture: true });
  }, event);
}

function counted(page: Page): Promise<number> {
  return page.evaluate(() => Number(document.documentElement.dataset.events));
}
