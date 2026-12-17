import { expect, test } from "vite-plus/test";
import { contrast } from "./contrast.ts";
import { pairs } from "./pairs.ts";
import { readTokens } from "./read.ts";

/** Nothing is learnt from these alone, or WCAG asks nothing of them. */
const exempt = ["border", "sidebar-border", "scrim", "disabled", "disabled-foreground"];

const colours = readTokens().find(({ name }) => name === "color")!.tokens;

test.each(["light", "dark"] as const)("every pair of colours is clear in %s", (appearance) => {
  const value = (name: string): string => {
    const token = colours[name];
    if (!token || !("light" in token)) throw new Error(`No colour with two values named ${name}`);
    return token[appearance];
  };

  const unclear = pairs.flatMap(([front, backs, target]) =>
    backs
      .map((back) => ({ back, ratio: contrast(value(front), value(back)) }))
      .filter(({ ratio }) => ratio < target)
      .map(({ back, ratio }) => `${front} on ${back}: ${ratio.toFixed(2)}, needs ${target}`),
  );

  expect(unclear).toEqual([]);
});

test("a colour nobody has paired with another is noticed", () => {
  const known = new Set([...pairs.flatMap(([front, backs]) => [front, ...backs]), ...exempt]);

  expect(Object.keys(colours).filter((name) => !known.has(name))).toEqual([]);
});

// Worked out apart from this code, from the formula in WCAG 2.2.
test.each([
  ["#000000", "#ffffff", 21],
  ["#ffffff", "#c4402f", 5.1],
  ["#827a71", "#fff9f3", 4.04],
])("the contrast of %s and %s is %d", (one, other, ratio) => {
  expect(contrast(one, other)).toBeCloseTo(ratio, 2);
});

test("a colour that is not written as #rrggbb has no contrast", () => {
  expect(() => contrast("rgb(0 0 0 / 0.5)", "#ffffff")).toThrow(/rgb\(0 0 0/);
});
