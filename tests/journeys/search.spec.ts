import type { Page } from "@playwright/test";
import { expect, settled, test, versions } from "../support/example.ts";

const rows = (page: Page) =>
  page.getByRole("region", { name: "Members" }).locator("tbody tr:visible");
const search = (page: Page) => page.getByRole("searchbox", { name: "Search members" });
const pill = (page: Page) => page.getByRole("button", { name: /^Status:/ });

for (const version of versions) {
  test(`${version}: a customer searches the members, filters to none, clears the filters and sees them again`, async ({
    page,
  }) => {
    await page.goto(`/${version}/members.html`);
    await settled(page);
    await expect(rows(page)).toHaveCount(5);

    await search(page).fill("a");
    await expect(rows(page)).toHaveCount(4);
    await expect(page.getByRole("status")).toHaveText("4 members");
    await expect(search(page)).toBeFocused();

    await pill(page).click();
    await page.getByRole("radio", { name: "Owing" }).check();
    await expect(pill(page)).toHaveAccessibleName("Status: Owing");
    await expect(rows(page)).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(pill(page)).toBeFocused();

    await search(page).fill("Chen");
    await expect(page.getByRole("region", { name: "Members" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "No members match" })).toBeVisible();
    await expect(page.getByRole("status").last()).toHaveText("No members match");

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(rows(page)).toHaveCount(5);
    await expect(pill(page)).toHaveAccessibleName("Status: All");
    await expect(search(page)).toHaveValue("");
    await expect(search(page)).toBeFocused();
  });

  test(`${version}: on a phone, the filter's choices come up from the bottom`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${version}/members.html`);
    await settled(page);
    await pill(page).click();
    const panel = page.getByRole("dialog", { name: "Status: All" });
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(Math.round(box.y + box.height)).toBe(844);
    expect(Math.round(box.width)).toBe(390);
  });
}

test("html: without a script, the search and the filter are a form that sends both", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/html/members.html");
  await search(page).fill("Amina");
  await pill(page).click();
  await page.getByRole("radio", { name: "Paid" }).check();
  await page.getByRole("button", { name: "Apply" }).click();
  await page.waitForURL(/members\.html\?q=Amina&status=paid$/);
  await context.close();
});
