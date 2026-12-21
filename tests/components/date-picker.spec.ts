import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";

const field = (page: Page) => page.getByRole("textbox").first();
const sent = (page: Page) =>
  page.locator('input[type="hidden"][name="delivery"], input[name="delivery"]').first();

for (const version of versions) {
  test(`${version}: a date can be typed without the calendar, and is sent in one form`, async ({
    page,
  }) => {
    await openExample(page, "date-picker", version);
    await field(page).fill("5/2/2031");
    await field(page).press("Tab");
    await expect(field(page)).toHaveValue("05/02/2031");
    await expect(sent(page)).toHaveValue("2031-05-02");

    await field(page).fill("not a date");
    await field(page).press("Tab");
    await expect(page.getByRole("alert")).toHaveText(
      "Enter a whole date, with its day, month and year",
    );
    await expect(sent(page)).toHaveValue("");
  });

  test(`${version}: the earliest, the latest and the days not offered are refused`, async ({
    page,
  }) => {
    await openExample(page, "date-picker", version);
    for (const [typed, error] of [
      ["02/28/2031", "Deliveries start in March"],
      ["07/01/2031", "Deliveries end in June"],
      ["04/18/2031", "We do not deliver on that day"],
    ]) {
      await field(page).fill(typed!);
      await field(page).press("Tab");
      await expect(page.getByRole("alert")).toHaveText(error!);
    }
    await page.getByRole("button", { name: "Choose a date" }).click();
    // It can have the focus, and says that it cannot be chosen. A forced click does not
    // wait for the calendar to be beside its button, and the pointer over the day does.
    const refused = page.getByRole("button", { name: "Friday, April 18, 2031" });
    await refused.hover();
    await refused.click({ force: true });
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(sent(page)).toHaveValue("");
  });

  test(`${version}: in Arabic the calendar has its months, days, digits and week`, async ({
    page,
  }) => {
    await openExample(page, "date-picker", version, { language: "ar" });
    // Its digits are those the browser gives the language.
    const [shown, fifteenth] = await page.evaluate(() => {
      const format = (options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat("ar", { ...options, timeZone: "UTC" }).format(
          Date.UTC(2031, 3, 15, 12),
        );
      return [
        format({ day: "2-digit", month: "2-digit", year: "numeric" }),
        format({ day: "numeric" }),
      ];
    });
    await expect(field(page)).toHaveValue(
      shown!.replace(/15|١٥/, (day) => (day === "15" ? "14" : "١٤")),
    );
    await page.getByRole("button", { name: "اختر تاريخًا" }).click();
    await expect(page.getByRole("heading")).toHaveText(/أبريل|نيسان/);
    // The week starts on Saturday.
    await expect(page.getByRole("columnheader").first()).toHaveAttribute("abbr", "السبت");
    await expect(page.locator(":focus")).toHaveAttribute("data-date", "2031-04-14");
    // Right to left, the next day is to the left.
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(":focus")).toHaveText(fifteenth!);
  });

  test(`${version}: a chosen date is the same day in every time zone`, async ({ browser }) => {
    for (const timezoneId of ["Pacific/Kiritimati", "Pacific/Pago_Pago"]) {
      const context = await browser.newContext({ timezoneId });
      const page = await context.newPage();
      await openExample(page, "date-picker", version);
      await page.getByRole("button", { name: "Choose a date" }).click();
      await page.getByRole("button", { name: "Thursday, April 24, 2031" }).click();
      await expect(field(page)).toHaveValue("04/24/2031");
      await expect(sent(page)).toHaveValue("2031-04-24");
      await context.close();
    }
  });

  test(`${version}: a day chosen from the calendar takes away the error of what was typed`, async ({
    page,
  }) => {
    await openExample(page, "date-picker", version);
    await field(page).fill("04/18/2031");
    await field(page).press("Tab");
    await expect(page.getByRole("alert")).toHaveText("We do not deliver on that day");
    await page.getByRole("button", { name: "Choose a date" }).click();
    await page.getByRole("button", { name: "Tuesday, April 15, 2031" }).click();
    await expect(field(page)).toHaveValue("04/15/2031");
    await expect(page.getByRole("alert")).toHaveCount(0);
    await expect(field(page)).not.toHaveAttribute("aria-invalid", "true");
  });

  test(`${version}: the month's arrows point back and on along the line`, async ({ page }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "date-picker", version, { language });
      await page.getByRole("button", { name: /^(Choose a date|اختر تاريخًا)$/ }).click();
      // Which way the corner of each arrow's two strokes points, across the screen.
      const across = (which: "previous" | "next") =>
        page.locator(`.ink-calendar-${which}`).evaluate((button) => {
          const style = getComputedStyle(button, "::after");
          const drawn = (side: string) =>
            parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0;
          const [x, y] = [drawn("left") ? -1 : drawn("right") ? 1 : 0, drawn("top") ? -1 : 1];
          const [sx = 1, sy = sx] =
            style.scale === "none" ? [] : style.scale.split(" ").map(Number);
          const turn = ((style.rotate === "none" ? 0 : parseFloat(style.rotate)) * Math.PI) / 180;
          const [ax, ay] = [x * sx, y * sy];
          return Math.sign(Math.round(ax * Math.cos(turn) - ay * Math.sin(turn)));
        });
      const back = language === "ar" ? 1 : -1;
      expect(await across("previous"), `${language}: previous`).toBe(back);
      expect(await across("next"), `${language}: next`).toBe(-back);
    }
  });

  test(`${version}: Shift with Page Down moves on a year`, async ({ page }) => {
    await openExample(page, "date-picker", version);
    await page.getByRole("button", { name: "Choose a date" }).click();
    await expect(page.locator(":focus")).toHaveAccessibleName("Monday, April 14, 2031");
    await page.keyboard.press("Shift+PageDown");
    await expect(page.locator(":focus")).toHaveAccessibleName("Wednesday, April 14, 2032");
    await expect(page.locator(":focus")).toHaveAttribute("aria-disabled", "true");
  });

  test(`${version}: another month is said without moving the focus`, async ({ page }) => {
    await openExample(page, "date-picker", version);
    await page.getByRole("button", { name: "Choose a date" }).click();
    const calendar = page.getByRole("dialog");
    // The title is not a live region of its own: the month is said once, as news.
    await expect(calendar.getByRole("heading")).not.toHaveAttribute("aria-live");
    await expect(page.locator(":focus")).toHaveAccessibleName("Monday, April 14, 2031");
    await page.keyboard.press("PageDown");
    await expect(page.locator(":focus")).toHaveAccessibleName("Wednesday, May 14, 2031");
    await expect(calendar.getByRole("status")).toHaveText("May 2031");
    await calendar.getByRole("button", { name: "Next month" }).click();
    await expect(calendar.getByRole("status").last()).toHaveText("June 2031");
  });
}

test("html: without its script it is the browser's date input, and sends the same value", async ({
  page,
}) => {
  await page.route("**/components/date-picker/script.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" }),
  );
  await openExample(page, "date-picker", "html");
  await expect(page.locator('input[name="delivery"]')).toHaveAttribute("type", "date");
  await expect(page.locator('input[name="delivery"]')).toHaveValue("2031-04-14");
  await expect(page.getByRole("button", { name: "Choose a date" })).toBeHidden();
});
