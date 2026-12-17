import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, type Page } from "@playwright/test";
import type { AxeResults, RunOptions } from "axe-core";
import { appearances, openExample } from "../support/example.ts";
import { looksOf } from "../support/records.ts";
import { perform } from "../support/steps.ts";
import type { Check } from "./index.ts";

const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const options: RunOptions = {
  runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
  // The one rule of WCAG 2.2, which axe leaves out unless it is asked.
  rules: { "target-size": { enabled: true } },
  resultTypes: ["violations"],
};

export const wcagCheck: Check = async (page, record, version) => {
  for (const appearance of appearances) {
    for (const { name, view, steps } of looksOf(record)) {
      await openExample(page, record.name, version, { ...view, appearance });
      await perform(page, steps);
      expect(await violations(page), `${name}, ${appearance}`).toEqual([]);
    }
  }
};

/** What axe finds wrong on the page as it is. */
export async function violations(page: Page): Promise<string[]> {
  await page.evaluate(axe);
  const { violations: found } = await page.evaluate(
    (asked) =>
      (window as unknown as { axe: { run(options: RunOptions): Promise<AxeResults> } }).axe.run(
        asked,
      ),
    options,
  );
  return found.flatMap(({ id, help, nodes }) =>
    nodes.map(({ html, failureSummary }) => `${id}: ${help}\n${html}\n${failureSummary}`),
  );
}
