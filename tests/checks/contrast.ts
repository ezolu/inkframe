import { expect } from "@playwright/test";
import { partsOf } from "../support/areas.ts";
import { appearances, openExample } from "../support/example.ts";
import { type Area, contrast, Picture } from "../support/pixels.ts";
import { looksOf } from "../support/records.ts";
import { perform } from "../support/steps.ts";
import type { Check } from "./index.ts";

/** How far outside a control its surroundings are looked at, and how far inside its outline. */
const outside = 3;
const inside = 4;

/**
 * Reads the colours off the screen, as axe cannot: 4.5:1 for text, 3:1 for
 * large text, icons and the outline of a field. A disabled control is held to
 * the same, though WCAG lets it off.
 */
export const contrastCheck: Check = async (page, record, version) => {
  const unclear: string[] = [];
  for (const appearance of appearances) {
    for (const { name, view, steps } of looksOf(record)) {
      await openExample(page, record.name, version, { ...view, appearance });
      await perform(page, steps);
      const { text, icons, outlines } = await partsOf(page);
      const area = around([...text, ...icons, ...outlines], page.viewportSize()!);
      if (!area) continue;
      const picture = await Picture.of(page, area);
      const found = [
        ...text.map((part) => ({
          ...part,
          has: picture.colours(part).contrast,
          needs: part.large ? 3 : 4.5,
        })),
        ...icons.map((part) => ({ ...part, has: picture.colours(part).contrast, needs: 3 })),
        ...outlines.map((part) => ({ ...part, has: outline(picture, part), needs: 3 })),
      ];
      unclear.push(
        ...found
          .filter(({ has, needs }) => has < needs)
          .map(
            ({ what, has, needs }) =>
              `${name}, ${appearance}: ${what} has ${has.toFixed(2)}:1, not ${needs}:1`,
          ),
      );
    }
  }
  expect(unclear, "contrast").toEqual([]);
};

/** The least contrast, of the four sides, between an edge and what is around it. */
function outline(picture: Picture, { x, y, width, height }: Area): number {
  const middle = { x: x + width / 2, y: y + height / 2 };
  const sides: ((inwards: number) => [number, number])[] = [
    (inwards) => [x + inwards, middle.y],
    (inwards) => [x + width - inwards, middle.y],
    (inwards) => [middle.x, y + inwards],
    (inwards) => [middle.x, y + height - inwards],
  ];
  return Math.min(
    ...sides.map((side) => {
      const surroundings = picture.at(...side(-outside));
      let best = 1;
      for (let at = -outside; at <= inside; at += 1 / picture.scale) {
        best = Math.max(best, contrast(picture.at(...side(at)), surroundings));
      }
      return best;
    }),
  );
}

function around(areas: Area[], window: { width: number; height: number }): Area | undefined {
  if (areas.length === 0) return undefined;
  const start = {
    x: Math.max(0, Math.floor(Math.min(...areas.map(({ x }) => x)) - 8)),
    y: Math.max(0, Math.floor(Math.min(...areas.map(({ y }) => y)) - 8)),
  };
  const end = {
    x: Math.min(window.width, Math.ceil(Math.max(...areas.map((a) => a.x + a.width)) + 8)),
    y: Math.min(window.height, Math.ceil(Math.max(...areas.map((a) => a.y + a.height)) + 8)),
  };
  return { ...start, width: end.x - start.x, height: end.y - start.y };
}
