import { expect, type Page } from "@playwright/test";
import type { GeneratedRecord } from "../../examples/component-record.ts";
import { usedArea } from "../support/areas.ts";
import { appearances, openExample, type Version } from "../support/example.ts";
import { pixelsThatDiffer } from "../support/pixels.ts";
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
      const pixels = pixelsThatDiffer(await look(one), await look(other));
      if (pixels > 0) differences.push(`${name}, ${appearance}: ${pixels} pixels differ`);
    }
  }
  expect(differences, `${one} and ${other}`).toEqual([]);
}
