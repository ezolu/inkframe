import { test as base, expect, type Frame, type Page } from "@playwright/test";
import type { Language, Size } from "../../examples/component-record.ts";
import { appPages } from "../../examples/pages.ts";
import { recordOf } from "./records.ts";
import { translate } from "../../examples/translate.ts";

export { expect };

/** Every component is made twice. What a person notices must be the same in both. */
export const versions = ["html", "react"] as const;
export type Version = (typeof versions)[number];

/** A whole app of the checks' site: an example app, or a starter as its archive has it. */
export type App = Version | "starter-html" | "starter-react";
export const apps: readonly App[] = [...versions, "starter-html", "starter-react"];

/** The same app made twice, where a person must notice the same in both. */
export const pairs: readonly (readonly App[])[] = [
  ["html", "react"],
  ["starter-html", "starter-react"],
]
  .map((pair) => apps.filter((app) => pair.includes(app)))
  .filter((pair) => pair.length > 0);

const isStarter = (app: App) => app.startsWith("starter-");
/** The pages that an app has. A starter has none for a plan, which is the example's alone. */
export const pagesOf = (app: App) => appPages.filter((page) => !isStarter(app) || page !== "plan");
/** Where an app keeps the language that a person picked. */
export const languagePlace = (app: App) => (isStarter(app) ? "language" : "tansy-lane-language");
/** Whether the sections come after the content, as in the dock of the Ink Frame on a phone. */
export const navigationIsLast = (app: App, page: Page) =>
  isStarter(app) && page.viewportSize()!.width < 768;

export const appearances = ["light", "dark"] as const;
export type Appearance = (typeof appearances)[number];

export const languages = ["en", "ar", "ur"] as const satisfies Language[];

export const sizes: Record<Size, { width: number; height: number }> = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 800 },
};

/** How an example is looked at. What is left out is as a new visitor has it, at a desk. */
export interface View {
  example?: string;
  size?: Size;
  /** Instead of the size's own width. */
  width?: number;
  /** By the system's setting. */
  appearance?: Appearance;
  /** Saved by the person, whatever their system has. */
  chosen?: Appearance;
  language?: Language;
  /** With the long form of each text that has one. */
  long?: boolean;
}

/** The page of one component's example, made from the packed packages. */
export function exampleUrl(component: string, version: Version, view: View = {}): string {
  const { example = "example", language, long } = view;
  const query = new URLSearchParams({
    ...(version === "react" && { name: component, example }),
    ...(language && { language }),
    ...(long && { long: "" }),
  });
  const page =
    version === "html" ? `/html/components/${component}/${example}.html` : "/react/component.html";
  return query.size > 0 ? `${page}?${query}` : page;
}

/** Opens one example and waits until it is all there. */
export async function openExample(
  page: Page,
  component: string,
  version: Version,
  view: View = {},
): Promise<void> {
  const { size = "desktop", width, appearance = "light", chosen } = view;
  const { width: usual, height } = sizes[size];
  // Whatever the last check left pressed or pointed at.
  await page.mouse.move(0, 0);
  await page.mouse.up();
  // And whatever Light or Dark was chosen there, with this choice in its place. A first
  // page has nowhere to keep one before it is open, so that one is opened twice.
  const first = page.url() === "about:blank";
  const choose = () =>
    page.evaluate((choice) => {
      localStorage.clear();
      if (choice) localStorage.setItem("ink-appearance", choice);
    }, chosen);
  if (!first) await choose();
  await page.setViewportSize({ width: width ?? usual, height });
  await setAppearance(page, appearance);
  await addTranslations(page, component);
  await page.goto(exampleUrl(component, version, view));
  if (first && chosen) {
    // Left while its script still loads, it would have an error.
    await settled(page);
    await choose();
    await page.reload();
  }
  await settled(page);

  // A tall example is seen whole, without scrolling.
  const whole = await page.evaluate(() => document.documentElement.scrollHeight);
  if (whole > height) await page.setViewportSize({ width: width ?? usual, height: whole });
}

/** The system's setting, which a person has until they choose Light or Dark for themselves. */
export async function setAppearance(page: Page, appearance: Appearance): Promise<void> {
  await page.emulateMedia({ colorScheme: appearance, reducedMotion: "reduce" });
}

const translated = new WeakMap<Page, string>();

/** The texts of a component's record, for every page opened after this. */
export async function addTranslations(page: Page, component: string): Promise<void> {
  if (translated.get(page) === component) return;
  translated.set(page, component);
  await page.addInitScript(translate, recordOf(component).text);
}

/** Waits until a page, or a frame of one, has its example and its fonts, and ends its transitions. */
export async function settled(page: Page | Frame): Promise<void> {
  // One call for it all: each is a trip to the browser, and this is made for every page.
  await page.evaluate(async () => {
    while (document.querySelector("#root")?.childElementCount === 0) {
      await new Promise(requestAnimationFrame);
    }
    // A browser asks for a font once it lays out text in it, which may be a frame from now.
    do {
      await document.fonts.ready;
      await new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)));
    } while (document.fonts.status === "loading");
    for (const animation of document.getAnimations()) {
      if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
    }
  });
}

/**
 * Playwright's test, which also fails when a page has an error or asks for
 * anything that the app does not serve itself.
 */
export const test = base.extend<{ page: Page }>({
  page: async ({ page, baseURL }, run) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("request", (request) => {
      const url = request.url();
      if (!url.startsWith(`${baseURL}/`) && !/^(?:data|blob):/.test(url)) problems.push(url);
    });
    await run(page);
    expect(problems, "errors, and requests to elsewhere").toEqual([]);
  },
});
