import type { Page } from "@playwright/test";
import {
  addTranslations,
  exampleUrl,
  languages,
  settled,
  setAppearance,
  sizes,
  type Version,
} from "./example.ts";
import type { Screenshot } from "./screenshots.ts";

const gap = 16;

/**
 * Opens one page that holds an example in every language, with its usual text
 * and with long text, each in a frame as wide as the screen it stands for. One
 * picture then shows what would take six.
 */
export async function openOverview(
  page: Page,
  component: string,
  version: Version,
  { overview, appearance }: Extract<Screenshot, { overview: object }>,
): Promise<void> {
  const { example, size, fillsScreen } = overview;
  const { width, height } = sizes[size];
  const columns = size === "phone" ? languages.length : 1;
  const frames = [false, true].flatMap((long) =>
    languages.map((language) => {
      const url = exampleUrl(component, version, { example, language, long });
      const tall = fillsScreen ? height : 0;
      return `<figure>
        <figcaption>${language}${long ? ", long" : ""}</figcaption>
        <iframe src="${url.replaceAll("&", "&amp;")}" width="${width}" height="${tall}"></iframe>
      </figure>`;
    }),
  );

  // The picture is of the whole page, so a low window leaves nothing blank under it.
  await page.setViewportSize({ width: columns * (width + gap) + gap, height: 100 });
  await setAppearance(page, appearance);
  await addTranslations(page, component);
  // A page of the same site, so that its frames can be measured.
  await page.goto("/html/");
  // A frame has the appearance of what is around it, not the system's.
  await page.setContent(`<!doctype html>
    <style>
      :root { color-scheme: ${appearance}; }
      body { display: grid; grid-template-columns: repeat(${columns}, ${width}px);
             gap: ${gap}px; margin: ${gap}px; background: #808080; }
      figure { margin: 0; }
      figcaption { font: 12px/20px sans-serif; color: #000; }
      iframe { display: block; border: 0; }
    </style>
    ${frames.join("")}`);
  await Promise.all(page.frames().map(settled));
  if (!fillsScreen) {
    await page.evaluate(() => {
      for (const frame of document.querySelectorAll("iframe")) {
        frame.height = String(frame.contentDocument!.documentElement.scrollHeight);
      }
    });
  }
}
