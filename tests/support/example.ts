import { test as base, expect, type Page } from "@playwright/test";

export { expect };

/** Every component is made twice. What a person notices must be the same in both. */
export const versions = ["html", "react"] as const;
export type Version = (typeof versions)[number];

/** The page of one component's example, made from the packed packages. */
export function exampleUrl(component: string, version: Version): string {
  return version === "html"
    ? `/html/components/${component}.html`
    : `/react/component.html?name=${component}`;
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
