import type { Locator, Page } from "@playwright/test";
import type { Part, Step } from "../../examples/component-record.ts";
import { settled } from "./example.ts";

export function find(page: Page, { role, name }: Part): Locator {
  // Native summaries have no ARIA role for getByRole. Keep their browser semantics.
  if (role === "summary") return page.locator("summary").and(page.getByText(name, { exact: true }));
  return page.getByRole(role as Parameters<Page["getByRole"]>[0], { name, exact: true });
}

/** Presses a key. Safari takes Tab to every control only with Option, unless a setting is changed. */
export async function press(page: Page, keys: string): Promise<void> {
  const safari = page.context().browser()?.browserType().name() === "webkit";
  await page.keyboard.press(safari && /(?:^|\+)Tab$/.test(keys) ? `Alt+${keys}` : keys);
}

export async function perform(page: Page, steps: Step[]): Promise<void> {
  for (const step of steps) {
    if ("press" in step) await press(page, step.press);
    else if ("hover" in step) await find(page, step.hover).hover();
    else if ("focus" in step) await find(page, step.focus).focus();
    else if ("click" in step) await find(page, step.click).click();
    else if ("fill" in step) await find(page, step.fill).fill(step.with);
    else {
      await find(page, step.hold).hover();
      await page.mouse.down();
    }
    await drawn(page);
    await settled(page);
  }
}

/** Waits for two frames. Firefox scrolls to where a key has put the cursor in the next one. */
async function drawn(page: Page): Promise<void> {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
}
