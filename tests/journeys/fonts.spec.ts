import type { Page } from "@playwright/test";
import type { Language } from "../../examples/component-record.ts";
import { expect, openExample, settled, test, versions } from "../support/example.ts";
import { wearTheme } from "../support/theme.ts";

/** The font files that the browser asks for from now on, without a build's own ending. */
function fontsOf(page: Page): Set<string> {
  const asked = new Set<string>();
  page.on("request", (request) => {
    const file = new URL(request.url()).pathname.split("/").at(-1)!;
    if (file.endsWith(".woff2")) asked.add(file.replace(/(?:-[\w-]{8})?\.woff2$/, ""));
  });
  return asked;
}

const arabic = "noto-sans-arabic-arabic";

for (const version of versions) {
  for (const [component, what, font] of [
    ["heading", "a heading", "bricolage-grotesque-latin"],
    ["text", "a paragraph", "instrument-sans-latin"],
    ["button", "a control", "instrument-sans-latin"],
    ["code", "code", "geist-mono-latin"],
  ] as const) {
    test(`${version}: ${what} in English asks for ${font}, and not for Arabic`, async ({
      page,
    }) => {
      const asked = fontsOf(page);
      await openExample(page, component, version);
      expect([...asked]).toContain(font);
      expect([...asked]).not.toContain(arabic);
    });

    for (const language of ["ar", "ur"] as const satisfies Language[]) {
      test(`${version}: ${what} in ${language} asks for Noto Sans Arabic`, async ({ page }) => {
        const asked = fontsOf(page);
        await openExample(page, component, version, { language });
        expect([...asked]).toContain(arabic);
      });
    }

    test(`${version}: ${what} in the system's fonts asks for no font`, async ({ page }) => {
      const system = { heading: "system", body: "system", code: "system" };
      await wearTheme(page, { fonts: system });
      const asked = fontsOf(page);
      for (const language of ["en", "ar", "ur"] as const) {
        await openExample(page, component, version, { language });
      }
      expect([...asked]).toEqual([]);
    });
  }

  test(`${version}: signs that Arabic shares with English do not bring its font`, async ({
    page,
  }) => {
    const asked = fontsOf(page);
    await openExample(page, "button", version);
    // A hyphen that does not break, marks of direction, and an emoji that is joined from three.
    await page
      .getByRole("button")
      .evaluate(
        (button) => (button.textContent = "e\u2011mail \u200e1042\u200f 👩\u200d👩\u200d👧"),
      );
    await settled(page);
    expect([...asked]).not.toContain(arabic);
  });
}
