import { expect, type Page } from "@playwright/test";
import type { GeneratedRecord } from "../../examples/component-record.ts";
import { usedArea } from "../support/areas.ts";
import { appearances, openExample, type Version } from "../support/example.ts";
import { distance, Picture } from "../support/pixels.ts";
import { looksOf } from "../support/records.ts";
import { perform } from "../support/steps.ts";

/** Compares the two on the same screen, in each browser. The screenshots are of one browser alone. */
export async function samenessCheck(
  page: Page,
  record: GeneratedRecord,
  [one, other]: readonly [Version, Version],
): Promise<void> {
  const differences: string[] = [];
  for (const appearance of appearances) {
    for (const { name, view, steps } of looksOf(record)) {
      const look = async (version: Version) => {
        await openExample(page, record.name, version, { ...view, appearance });
        await perform(page, steps);
        return page.screenshot({ animations: "disabled", clip: await usedArea(page) });
      };
      const [first, second] = [await look(one), await look(other)];
      const dots = first.equals(second) ? 0 : different(new Picture(first), new Picture(second));
      if (dots > 0) differences.push(`${name}, ${appearance}: ${dots} pixels differ`);
    }
  }
  expect(differences, `${one} and ${other}`).toEqual([]);
}

function different(one: Picture, other: Picture): number {
  const [{ width, height }, size] = [one.area, other.area];
  if (width !== size.width || height !== size.height) return width * height;
  let dots = 0;
  for (const [x, y] of one.dots(one.area)) if (distance(one.at(x, y), other.at(x, y)) > 2) dots++;
  return dots;
}
