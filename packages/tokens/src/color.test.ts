import { expect, test } from "vite-plus/test";
import { contrast } from "./contrast.ts";
import { readTokens } from "./read.ts";

// Which colours meet on a screen, and the contrast WCAG 2.2 AA asks of them.
// A component that puts two others together adds that pair here.
const text = 4.5;
const cue = 3;
const surfaces = ["background", "card", "popover", "muted", "accent"];
const statuses = ["success", "warning", "error", "information"];

const pairs: [front: string, backs: string[], target: number][] = [
  ["foreground", [...surfaces, "secondary", "primary-soft"], text],
  ["foreground", statuses.map((status) => `${status}-soft`), text],
  ["muted-foreground", [...surfaces, "secondary"], text],
  ["card-foreground", ["card"], text],
  ["popover-foreground", ["popover"], text],
  ["accent-foreground", ["accent"], text],
  ["link", [...surfaces, "primary-soft"], text],
  ["link-hover", surfaces, text],
  ["primary-foreground", ["primary", "primary-hover", "primary-active"], text],
  ["primary-soft-foreground", ["primary-soft"], text],
  ["secondary-foreground", ["secondary", "secondary-hover", "secondary-active"], text],
  ["destructive-foreground", ["destructive", "destructive-hover", "destructive-active"], text],
  ...statuses.flatMap((status): typeof pairs => [
    [status, [...surfaces, `${status}-soft`], text],
    [`${status}-foreground`, [status], text],
  ]),
  ["sidebar-foreground", ["sidebar", "sidebar-accent"], text],
  ["sidebar-accent-foreground", ["sidebar", "sidebar-accent"], text],
  ["sidebar-primary-foreground", ["sidebar-primary"], text],

  ["input", surfaces, cue],
  ["ring", surfaces, cue],
  ["primary", surfaces, cue],
  ["destructive", surfaces, cue],
  ["sidebar-ring", ["sidebar", "sidebar-accent"], cue],
  ["sidebar-primary", ["sidebar", "sidebar-accent"], cue],
];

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
