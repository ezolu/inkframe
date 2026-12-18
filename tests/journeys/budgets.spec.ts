// What each page of the example app brings of CSS, JavaScript and fonts, on a first
// visit in each language, kept within the budgets of budgets.ts.
import type { Browser } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import { budgets, overBudget, type Weights, weigh } from "../budgets.ts";
import { expect, languages, settled, test, type Version, versions } from "../support/example.ts";

const pages = ["sign-in", "recover", "welcome", "beds", "members", "plan", "index"];

/** What one page weighs when it is opened with nothing in the browser's cache. */
async function weighPage(browser: Browser, version: Version, file: string, language: Language) {
  const context = await browser.newContext();
  await context.addInitScript(
    (picked) => localStorage.setItem("tansy-lane-language", picked),
    language,
  );
  const page = await context.newPage();
  const files: Promise<{ url: string; body: Buffer }>[] = [];
  page.on("response", (response) => {
    files.push(response.body().then((body) => ({ url: response.url(), body })));
  });
  await page.goto(`/${version}/${file}.html`);
  await settled(page);
  if (file === "members") await expect(page.locator("tbody tr:visible")).toHaveCount(5);
  await settled(page);
  const weights = weigh(await Promise.all(files));
  await context.close();
  return weights;
}

for (const version of versions) {
  test(`${version}: no page brings more CSS, JavaScript or fonts than its budget`, async ({
    browser,
  }, info) => {
    const heaviest: Weights = { css: 0, js: 0, fonts: 0 };
    for (const file of pages) {
      for (const language of languages) {
        const weights = await weighPage(browser, version, file, language);
        for (const kind of Object.keys(heaviest) as (keyof Weights)[]) {
          heaviest[kind] = Math.max(heaviest[kind], weights[kind]);
        }
      }
    }
    // Where a new budget is read from: make e2e-spec SPEC=budgets prints it.
    info.annotations.push({ type: "weighed", description: JSON.stringify(heaviest) });
    console.log(`${version} weighs ${JSON.stringify(heaviest)}`);
    expect(overBudget(version, heaviest, budgets[version])).toEqual([]);
  });
}
