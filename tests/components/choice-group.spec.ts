import type { Page } from "@playwright/test";
import { expect, openExample, test, versions } from "../support/example.ts";
import { press } from "../support/steps.ts";

const delivery = (page: Page) => page.getByRole("radiogroup", { name: "How should we send it?" });
const about = (page: Page) => page.getByRole("group", { name: "What should we tell you about?" });
const radio = (page: Page, name: string) => page.getByRole("radio", { name, exact: true });
const checkbox = (page: Page, name: string) => page.getByRole("checkbox", { name, exact: true });
/** By keyboard: an error that appears as a group is left moves the button from under a pointer. */
const submit = (page: Page) => page.getByRole("button", { name: "Continue" }).press("Enter");

for (const version of versions) {
  test.describe(version, () => {
    test("the help and the error of a group belong to the group, and a choice has its own", async ({
      page,
    }) => {
      await openExample(page, "choice-group", version);
      await expect(delivery(page)).toHaveAccessibleDescription("We pack every order by hand");
      await expect(radio(page, "To your door")).toHaveAccessibleDescription("In two or three days");
      await expect(radio(page, "You collect it")).toHaveAccessibleDescription("");

      await openExample(page, "choice-group", version, { example: "form" });
      await expect(about(page)).toHaveAccessibleDescription("Pick at least one");
      await expect(checkbox(page, "New orders")).toHaveAccessibleDescription("");
    });

    test("any choice of a group puts the group right", async ({ page }) => {
      await openExample(page, "choice-group", version, { example: "form" });
      await checkbox(page, "Late payments").press("Space");

      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(about(page)).toHaveAccessibleDescription("");
      for (const name of ["New orders", "Late payments"]) {
        await expect(checkbox(page, name)).not.toHaveAttribute("aria-invalid");
      }
    });

    test("a form waits for a group that has to be answered, and sends what was picked", async ({
      page,
    }) => {
      await openExample(page, "choice-group", version, { example: "form" });
      await checkbox(page, "New orders").press("Space");
      await checkbox(page, "Late payments").press("Space");
      await submit(page);
      await expect(page.getByRole("alert")).toHaveText("Pick how we should send it");
      await expect(delivery(page)).toHaveAttribute("aria-invalid", "true");
      await expect(delivery(page)).toHaveAccessibleDescription("Pick how we should send it");
      await expect(radio(page, "To your door")).toBeFocused();

      await page.keyboard.press("ArrowDown");
      await expect(radio(page, "To a shop near you")).toBeChecked();
      await expect(page.getByRole("alert")).toHaveCount(0);
      await expect(delivery(page)).not.toHaveAttribute("aria-invalid");

      const sent = /\?/;
      await page.route(sent, (route) => route.fulfill({ status: 204 }));
      const request = page.waitForRequest(sent);
      await submit(page);
      const { searchParams } = new URL((await request).url());
      expect(searchParams.get("delivery")).toBe("shop");
      expect(searchParams.getAll("about")).toEqual(["orders", "payments"]);
    });

    test("a group that a person only passes through is not called wrong", async ({ page }) => {
      await openExample(page, "choice-group", version, { example: "form" });
      await radio(page, "To your door").focus();
      await press(page, "Tab");
      await expect(page.getByRole("alert")).toHaveText(["Pick at least one"]);
    });

    test("the whole of a choice is hit, and nothing of the next", async ({ page }) => {
      await openExample(page, "choice-group", version, { example: "form", size: "phone" });
      const picked: boolean[] = [];
      for (const name of ["New orders", "Late payments"]) {
        const { x, y, height } = (await page.getByText(name).boundingBox())!;
        for (const from of [-21, 21]) {
          await page.mouse.click(x + 20, y + height / 2 + from);
          picked.push(await checkbox(page, "New orders").isChecked());
          picked.push(await checkbox(page, "Late payments").isChecked());
        }
      }
      expect(picked).toEqual([true, false, false, false, false, true, false, false]);
    });
  });
}

test("html: the choices can be made and sent without a script", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/html/components/choice-group/form.html");
  await page.getByText("To a shop near you").click();
  await page.getByText("New orders").click();
  const request = page.waitForRequest(/\?/);
  await page.getByRole("button", { name: "Continue" }).click();
  expect(new URL((await request).url()).search).toBe("?delivery=shop&about=orders");
  await context.close();
});
