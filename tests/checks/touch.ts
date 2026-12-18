import { expect } from "@playwright/test";
import { partsOf } from "../support/areas.ts";
import { openExample } from "../support/example.ts";
import { looksOf } from "../support/records.ts";
import { perform } from "../support/steps.ts";
import type { Check } from "./index.ts";

const least = 44;

export const touchCheck: Check = async (page, record, version) => {
  const small: string[] = [];
  const onPhones = record.examples.map(({ id }) => ({
    name: `${id} on a phone`,
    view: { example: id, size: "phone" as const },
    steps: [],
  }));
  for (const { name, view, steps } of [...looksOf(record), ...onPhones]) {
    await openExample(page, record.name, version, view);
    await perform(page, steps);
    const { targets } = await partsOf(page);
    small.push(
      ...targets
        .filter(({ hit }) => hit.width < least || hit.height < least)
        .map(({ what, hit }) => `${name}: ${what} is hit within ${hit.width} by ${hit.height}`),
    );
  }
  expect(small, "too small for a finger").toEqual([]);
};
