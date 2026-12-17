import { expect } from "@playwright/test";
import { openExample } from "../support/example.ts";
import type { Check } from "./index.ts";

/** Both versions are held to the record's words, so they agree with each other too. */
export const treeCheck: Check = async (page, { name, examples }, version) => {
  for (const { id, tree } of examples) {
    await openExample(page, name, version, { example: id });
    expect(await page.locator("body").ariaSnapshot(), `the tree of ${id}`).toBe(tree.trim());
  }
};
