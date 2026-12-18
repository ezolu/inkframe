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

    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(rows(page)).toHaveCount(5);
    await expect(pill(page)).toHaveAccessibleName("Status: All");
    await expect(search(page)).toHaveValue("");
    await expect(search(page)).toBeFocused();
  });

  test(`${version}: the number of members is said once typing pauses, and not at each letter`, async ({
    page,
  }) => {
    await page.goto(`/${version}/members.html`);
    await settled(page);
    await expect(rows(page)).toHaveCount(5);
    await page.evaluate(() => {
      (window as unknown as { said: string[] }).said = [];
      new MutationObserver((changes) => {
        for (const { target } of changes) {
          const region = target instanceof Element ? target : target.parentElement;
          if (region?.matches('[role="status"]') && region.textContent) {
            (window as unknown as { said: string[] }).said.push(region.textContent);
          }
        }
      }).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    await search(page).pressSequentially("nov", { delay: 50 });
    await expect(page.getByRole("status")).toHaveText("1 member");
    await page.waitForTimeout(1000);
    const said = await page.evaluate(() => (window as unknown as { said: string[] }).said);
    expect(said).toHaveLength(1);
  });

  test(`${version}: the list shows that it is loading, and an error offers to try again`, async ({
    page,
  }) => {
    await page.goto(`/${version}/members.html?offline&q=Chen`);
    const busy = page.getByRole("group", { name: "Members" });
    await expect(busy).toHaveAttribute("aria-busy", "true");
    await expect(busy.getByRole("status")).toHaveText("Loading members");

    const error = page.getByRole("alert");
    await expect(error.getByRole("heading")).toHaveText("Members could not be loaded");
    await expect(busy).toBeHidden();
    await expect(page.getByRole("region", { name: "Members" })).toBeHidden();
    await error.getByRole("button", { name: "Try again" }).click();
    await expect(search(page)).toBeFocused();
    await expect(page.getByRole("group", { name: "Members" })).toBeVisible();
    await expect(rows(page)).toHaveCount(1);
    await expect(page.getByRole("status").last()).toHaveText("1 member");
    await expect(page.getByRole("alert")).toBeHidden();
  });

  test(`${version}: clearing the filters clears them from the address too`, async ({ page }) => {
    await page.goto(`/${version}/members.html?q=Zed&status=paid`);
    await settled(page);
    await expect(page.getByRole("heading", { name: "No members match" })).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).click();
    await expect(rows(page)).toHaveCount(5);
    expect(new URL(page.url()).search).toBe("");
    await page.reload();
    await expect(rows(page)).toHaveCount(5);
  });

  test(`${version}: on a phone, the filter's choices come up from the bottom`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${version}/members.html`);
    await settled(page);
    await pill(page).click();
    const panel = page.getByRole("dialog", { name: "Status: All" });
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((each) => each.matches(":modal"))).toBe(true);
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

test("html: without a script, clearing the filters goes to the page without them", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/html/members.html?q=Amina&status=paid");
  // A server would show the empty state; this page has none to, so the link is read.
  await expect(page.locator("#no-results a")).toHaveAttribute("href", "members.html");
  await context.close();
});
