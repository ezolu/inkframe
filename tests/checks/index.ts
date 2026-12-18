import type { Page } from "@playwright/test";
import type { GeneratedRecord } from "../../examples/component-record.ts";
import { versions, type Version } from "../support/example.ts";
import { choiceCheck } from "./choice.ts";
import { contrastCheck } from "./contrast.ts";
import { fitCheck } from "./fit.ts";
import { focusCheck } from "./focus.ts";
import { forcedColoursCheck } from "./forced-colours.ts";
import { outcomesCheck } from "./outcomes.ts";
import { samenessCheck } from "./sameness.ts";
import { touchCheck } from "./touch.ts";
import { treeCheck } from "./tree.ts";
import { wcagCheck } from "./wcag.ts";

/** Throws when an example of the component is not as it must be. */
export type Check = (page: Page, record: GeneratedRecord, version: Version) => Promise<void>;

/**
 * What every example goes through, from its record alone. A new one needs an
 * example that it fails, in broken.spec.ts.
 */
export const checks = {
  "says the same to a screen reader": treeCheck,
  "answers the keyboard and the pointer": outcomesCheck,
  "meets WCAG 2.2 AA": wcagCheck,
  "is clear in every state": contrastCheck,
  "keeps a saved Light or Dark": choiceCheck,
  "shows where the focus is": focusCheck,
  "keeps its states in forced colours": forcedColoursCheck,
  "is hit within 44px": touchCheck,
  "fits a narrow screen in every language": fitCheck,
} satisfies Record<string, Check>;

/** What takes both versions at once. */
export const checksOfBoth = {
  "looks the same in HTML and React": (page: Page, record: GeneratedRecord) =>
    samenessCheck(page, record, versions),
};

/** How many dots to a pixel, for the checks that read colours off the screen. */
export const closeUp: Partial<Record<string, number>> = {
  "is clear in every state": 4,
  "shows where the focus is": 2,
  "keeps its states in forced colours": 2,
};
