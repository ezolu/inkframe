import { expect } from "@playwright/test";
import { partsOf } from "../support/areas.ts";
import { languages, openExample } from "../support/example.ts";
import type { Check } from "./index.ts";

/** The width WCAG asks a page to work at, which is also 1280px at 400%. */
const width = 320;

export const fitCheck: Check = async (page, { name, examples }, version) => {
  const problems = new Set<string>();
  for (const { id } of examples) {
    for (const language of languages) {
      for (const long of [false, true]) {
        await openExample(page, name, version, {
          example: id,
          size: "phone",
          width,
          language,
          long,
        });
        const where = `${id}, ${language}${long ? ", long" : ""}`;
        const { wide, untranslated } = await page.evaluate(() => ({
          wide: document.documentElement.scrollWidth,
          untranslated: window.untranslated,
        }));
        const { spilt } = await partsOf(page);
        if (wide > width) problems.add(`${where}: it is ${wide}px wide on a ${width}px screen`);
        for (const text of spilt) problems.add(`${where}: "${text}" leaves its control`);
        for (const text of untranslated)
          problems.add(`${id}: "${text}" is not in the record's text`);
      }
    }
  }
  expect([...problems], "what does not fit").toEqual([]);
};
