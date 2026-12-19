// What each page of the example apps and the starters brings of CSS, JavaScript and
// fonts, on a first visit in each language, kept within the budgets of budgets.ts.
import type { Browser } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import { budgets, overBudget, type Weights, weigh } from "../budgets.ts";
import {
  type App,
  apps,
  expect,
  languagePlace,
  languages,
  pagesOf,
  settled,
  test,
} from "../support/example.ts";

/** What one page weighs when it is opened with nothing in the browser's cache. */
async function weighPage(browser: Browser, app: App, file: string, language: Language) {
  const context = await browser.newContext();
  await context.addInitScript(
    ([place, picked]) => localStorage.setItem(place!, picked!),
    [languagePlace(app), language],
  );
  const page = await context.newPage();
  const files: Promise<{ url: string; body: Buffer }>[] = [];
  page.on("response", (response) => {
    files.push(response.body().then((body) => ({ url: response.url(), body })));
  });
  await page.goto(`/${app}/${file}.html`);
  await settled(page);
  if (file === "members") await expect(page.locator("tbody tr:visible")).toHaveCount(5);
  await settled(page);
  const weights = weigh(await Promise.all(files));
  await context.close();
  return weights;
}

for (const app of apps) {
  test(`${app}: no page brings more CSS, JavaScript or fonts than its budget`, async ({
    browser,
  }, info) => {
    const heaviest: Weights = { css: 0, js: 0, fonts: 0 };
    for (const file of pagesOf(app)) {
      for (const language of languages) {
        const weights = await weighPage(browser, app, file, language);
        for (const kind of Object.keys(heaviest) as (keyof Weights)[]) {
          heaviest[kind] = Math.max(heaviest[kind], weights[kind]);
        }
      }
    }
    // Where a new budget is read from: make e2e-spec SPEC=budgets prints it.
    info.annotations.push({ type: "weighed", description: JSON.stringify(heaviest) });
    console.log(`${app} weighs ${JSON.stringify(heaviest)}`);
    expect(overBudget(app, heaviest, budgets[app])).toEqual([]);
  });
}
