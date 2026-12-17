import { expect } from "@playwright/test";
import { usedArea } from "../support/areas.ts";
import { type Appearance, appearances, openExample } from "../support/example.ts";
import { pixelsThatDiffer } from "../support/pixels.ts";
import type { Check } from "./index.ts";

/**
 * Saves Light or Dark, as a person does with the appearance switch, and then
 * changes the system's setting, which must change nothing. The other checks see
 * Light and Dark by the system's setting alone.
 */
export const choiceCheck: Check = async (page, { name, examples }, version) => {
  const swayed: string[] = [];
  for (const chosen of appearances) {
    for (const { id } of examples) {
      const look = async (appearance: Appearance) => {
        await openExample(page, name, version, { example: id, appearance, chosen });
        return page.screenshot({ animations: "disabled", clip: await usedArea(page) });
      };
      const pixels = pixelsThatDiffer(await look("light"), await look("dark"));
      if (pixels > 0) swayed.push(`${id}, ${chosen} chosen: ${pixels} pixels follow the system`);
    }
  }
  expect(swayed, "a choice that the system's setting changes").toEqual([]);
};
