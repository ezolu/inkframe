import { expect, type Page } from "@playwright/test";
import type { GeneratedRecord } from "../../examples/component-record.ts";
import { usedArea } from "../support/areas.ts";
import { type Appearance, appearances, openExample, type Version } from "../support/example.ts";
import { type Area, contrast, Picture } from "../support/pixels.ts";
import { press } from "../support/steps.ts";
import type { Check } from "./index.ts";

/** How far outside a control, and inside it, its focus may show. */
const outside = 8;
const inside = 4;

export const focusCheck: Check = async (page, record, version) => {
  const hidden: string[] = [];
  for (const appearance of appearances) {
    hidden.push(...(await hiddenFocus(page, record, version, appearance)));
  }
  expect(hidden, "focus that cannot be seen").toEqual([]);
};

/**
 * Tabs through each example, and compares each control with what it was before:
 * as much must change, by 3:1 or more, as a line of 1px around it.
 */
export async function hiddenFocus(
  page: Page,
  { name, examples }: GeneratedRecord,
  version: Version,
  appearance: Appearance,
): Promise<string[]> {
  const hidden: string[] = [];
  for (const { id } of examples) {
    await openExample(page, name, version, { example: id, appearance });
    // What is past the used area is as blank as its edge, which is what Picture gives there.
    const before = await Picture.of(page, await usedArea(page));
    const screen = { x: 0, y: 0, ...page.viewportSize()! };
    for (let stop = await nextStop(page); stop; stop = await nextStop(page)) {
      const area = stop.area;
      const shown = changed(before, await Picture.of(page, grown(area, screen)), area);
      const needed = 2 * (area.width + area.height);
      if (shown >= needed) continue;
      hidden.push(
        `${id}, ${appearance}: ${stop.what} changes ${Math.round(shown)} of ${Math.round(needed)} pixels`,
      );
    }
  }
  return hidden;
}

/** Moves on with Tab. Nothing when it has left the page, or come round again. */
async function nextStop(page: Page): Promise<{ what: string; area: Area } | undefined> {
  await press(page, "Tab");
  const area = await page.evaluate(() => {
    const active = document.activeElement;
    if (!active || active === document.body || active.hasAttribute("data-reached")) return;
    active.setAttribute("data-reached", "");
    // A transparent control is drawn by its label, so that is where its focus shows.
    const label = getComputedStyle(active).opacity === "0" && active.closest("label");
    const { x, y, width, height } = (label || active).getBoundingClientRect();
    return { x, y, width, height };
  });
  if (!area) return undefined;
  return { what: await page.locator(":focus").ariaSnapshot(), area };
}

function grown({ x, y, width, height }: Area, window: Area): Area {
  const start = { x: Math.max(0, x - outside), y: Math.max(0, y - outside) };
  return {
    ...start,
    width: Math.min(window.width, x + width + outside) - start.x,
    height: Math.min(window.height, y + height + outside) - start.y,
  };
}

/** How much changed near the edge of an area, in CSS pixels. Text that is selected does not count. */
function changed(before: Picture, after: Picture, { x, y, width, height }: Area): number {
  let dots = 0;
  after.eachDot(after.area, (colour, across, down) => {
    const was = before.at(across, down);
    if (colour === was) return;
    const within =
      across > x + inside &&
      across < x + width - inside &&
      down > y + inside &&
      down < y + height - inside;
    if (!within && contrast(was, colour) >= 3) dots++;
  });
  return dots / after.scale ** 2;
}
