import { expect, openExample, test, versions } from "../support/example.ts";

test("html: a chosen command is the dialog's returnValue", async ({ page }) => {
  await openExample(page, "command-palette", "html");
  await page.getByRole("button", { name: "Commands" }).click();
  await page.getByRole("combobox", { name: "Search commands" }).fill("sow");
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.querySelector("dialog")!.returnValue)).toBe("sow");
});

test("html: without data-ink-shortcut, the keys do nothing and the button still opens it", async ({
  page,
}) => {
  await openExample(page, "command-palette", "html");
  await page.evaluate(() => document.querySelector("dialog")!.removeAttribute("data-ink-shortcut"));
  await page.keyboard.press("Control+K");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Commands" }).click();
  await expect(page.getByRole("dialog", { name: "Commands" })).toBeVisible();
});

test("html: the app's own click on its button still comes", async ({ page }) => {
  await openExample(page, "command-palette", "html");
  const button = page.getByRole("button", { name: "Commands" });
  await button.evaluate((element) =>
    element.addEventListener("click", () => element.setAttribute("data-clicked", "")),
  );
  await button.click();
  await expect(page.getByRole("dialog", { name: "Commands" })).toBeVisible();
  await expect(button).toHaveAttribute("data-clicked", "");
});

for (const version of versions) {
  test(`${version}: it opens afresh, with nothing typed`, async ({ page }) => {
    await openExample(page, "command-palette", version);
    const search = page.getByRole("combobox", { name: "Search commands" });
    await page.keyboard.press("Control+K");
    await search.fill("zz");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+K");
    await expect(search).toHaveValue("");
    await expect(page.getByRole("option")).toHaveCount(5);
  });
}
