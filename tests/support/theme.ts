import type { Page } from "@playwright/test";

/** The accents that every component is tried in, beside InkFrame's own. */
export const accents = { indigo: "#4f46e5", teal: "#0f766e" };

/** Makes a theme's styles in the browser, as a page that helps to choose one would. */
export async function themeStyles(page: Page, theme: object): Promise<string> {
  return page.evaluate(async (theme) => {
    const script = "/html/inkframe/theme.js";
    const { contrastProblems, themeCss } = (await import(script)) as {
      contrastProblems: (theme: object) => object[];
      themeCss: (theme: object) => string;
    };
    if (contrastProblems(theme).length > 0) throw new Error("An unsafe accent");
    return themeCss(theme);
  }, theme);
}

/** Puts an app's theme, with a logo, on every example that is opened after this. */
export async function wearTheme(page: Page, theme: object): Promise<void> {
  await page.goto("/html/");
  const css = await themeStyles(page, {
    name: "Tansy Lane",
    ...theme,
    logo: { light: "/html/theme/logo.svg", dark: "/html/theme/logo-dark.svg" },
  });
  await page.route(/\/(?:html\/components\/.*|react\/component)\.html/, async (route) => {
    const body = await (await route.fetch()).text();
    await route.fulfill({
      contentType: "text/html",
      body: body.replace("</head>", () => `<style>${css}</style></head>`),
    });
  });
}
