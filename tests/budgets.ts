// How much CSS, JavaScript and font a page of an app may bring, at most, in
// bytes as a server sends them with Brotli. Set from what the pages of each version
// weighed when they were measured, with room for a little more, so that a change that
// makes a page much heavier fails `journeys/budgets.spec.ts` and has to say why.
// The numbers are for the heaviest page, in the heaviest language, at the first visit.
import { brotliCompressSync } from "node:zlib";
import type { App } from "./support/example.ts";

export type Kind = "css" | "js" | "fonts";
export type Weights = Record<Kind, number>;

// Measured in December 2026, for version 0.4.0, the same in Chromium, Firefox and WebKit:
//   html   css 20,792   js 15,723   fonts 237,310
//   react  css 14,087   js 93,963   fonts 237,310
// And the starters, for version 0.5.0:
//   html   css 20,817   js 15,895   fonts 237,310
//   react  css 13,276   js 78,518   fonts 237,310
// The HTML app takes the whole of inkframe.css and a script for each component it uses;
// the React app takes the CSS its build keeps, and React with it. The fonts are those of
// a page in Arabic or Urdu, which also needs Noto Sans Arabic.
const html = { css: 23_000, js: 18_000, fonts: 260_000 };
const react = { css: 16_000, js: 104_000, fonts: 260_000 };
/** A starter has the same screens as the example app, so it has the same budgets. */
export const budgets: Record<App, Weights> = {
  html,
  react,
  "starter-html": html,
  "starter-react": react,
};

/** What a file is, from its address. JSON that a script imports is part of the script. */
function kindOf(url: string): Kind | undefined {
  const ending = new URL(url).pathname.split(".").at(-1);
  if (ending === "css") return "css";
  if (ending === "js" || ending === "json") return "js";
  if (ending === "woff2") return "fonts";
  return undefined;
}

/** What the files that a page asked for weigh, by kind, as a server sends them with Brotli. */
export function weigh(files: { url: string; body: Buffer }[]): Weights {
  const weights: Weights = { css: 0, js: 0, fonts: 0 };
  for (const { url, body } of files) {
    const kind = kindOf(url);
    if (kind) weights[kind] += brotliCompressSync(body).length;
  }
  return weights;
}

/** What is over its budget, said so that the numbers can be compared. */
export function overBudget(version: string, weights: Weights, budget: Weights): string[] {
  return (Object.keys(budget) as Kind[])
    .filter((kind) => weights[kind] > budget[kind])
    .map(
      (kind) =>
        `${version}: ${kind} is ${weights[kind]} bytes with Brotli, over its budget of ${budget[kind]}`,
    );
}
