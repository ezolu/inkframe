import { expect, openExample, test, versions } from "../support/example.ts";

test("html: without its script it is an input with the browser's own suggestions", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/html/components/combobox/example.html");
  const input = page.getByRole("combobox", { name: "Herb" });
  await expect(input).toHaveAttribute("list", "herb-options");
  await expect(input).toHaveAttribute("name", "herb");
  await expect(page.locator("#herb-options option")).toHaveCount(9);
  await context.close();
});

for (const version of versions) {
  test(`${version}: a chosen option is the input's value, which a form sends`, async ({ page }) => {
    await openExample(page, "combobox", version);
    const input = page.getByRole("combobox", { name: "Herb" });
    await input.fill("ros");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(input).toHaveValue("Rosemary");
    const sent = await page.evaluate(() => {
      const form = document.createElement("form");
      const field = document.querySelector("input[name=herb]")!;
      field.parentElement!.append(form);
      form.append(field);
      return new FormData(form).get("herb");
    });
    expect(sent).toBe("Rosemary");
  });

  test(`${version}: Arabic is found without its vowel marks`, async ({ page }) => {
    await openExample(page, "combobox", version, { language: "ar" });
    const input = page.getByRole("combobox");
    await input.fill("نَعنا");
    await expect(page.getByRole("option")).toHaveText(["نعناع"]);
  });

  test(`${version}: nothing is filtered or chosen while an input method composes`, async ({
    page,
  }) => {
    await openExample(page, "combobox", version);
    const input = page.getByRole("combobox", { name: "Herb" });
    await input.focus();
    // As an input method writes: the text changes while the character is being composed.
    await input.evaluate((field: HTMLInputElement) => {
      field.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      field.value = "mi";
      field.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
    });
    await input.press("Enter");
    await expect(page.getByRole("listbox")).toBeHidden();
    await input.dispatchEvent("compositionend");
    await expect(page.getByRole("option")).toHaveText(["Mint"]);
  });

  test(`${version}: Escape empties the input, and the app hears it`, async ({ page }) => {
    await openExample(page, "combobox", version);
    const input = page.getByRole("combobox", { name: "Herb" });
    await input.fill("m");
    if (version === "react") await expect(input).toHaveAttribute("data-filled");
    await input.press("Escape");
    await input.press("Escape");
    await expect(input).toHaveValue("");
    // What the app's field knows of it: React's Field marks a field that holds a value.
    if (version === "react") await expect(input).not.toHaveAttribute("data-filled");
  });

  test(`${version}: once an option is chosen, the number of results is no longer said`, async ({
    page,
  }) => {
    await page.clock.install({ time: 0 });
    await openExample(page, "combobox", version);
    await page.clock.pauseAt(1000);
    const input = page.getByRole("combobox", { name: "Herb" });
    await input.fill("ros");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(input).toHaveValue("Rosemary");
    await page.clock.runFor(2000);
    await expect(page.getByRole("status")).toHaveCount(0);
  });

  test(`${version}: the number of results is said`, async ({ page }) => {
    await openExample(page, "combobox", version);
    await page.getByRole("combobox", { name: "Herb" }).fill("m");
    await expect(page.getByRole("status")).toHaveText("3 herbs");
  });
}

test("html: a combobox taken out of the page stops listening to it", async ({ page }) => {
  await openExample(page, "combobox", "html");
  await page.getByRole("combobox", { name: "Herb" }).focus();
  const left = await page.evaluate(async () => {
    // What the window still listens for, of scrolling and of its size.
    let listening = 0;
    const [add, remove] = [window.addEventListener, window.removeEventListener];
    window.removeEventListener = function (...args: Parameters<typeof remove>) {
      if (args[0] === "scroll" || args[0] === "resize") listening--;
      return remove.apply(this, args);
    };
    window.addEventListener = function (...args: Parameters<typeof add>) {
      if (args[0] === "scroll" || args[0] === "resize") listening++;
      return add.apply(this, args);
    };
    document.querySelector(".ink-combobox")!.remove();
    dispatchEvent(new Event("resize"));
    await new Promise((done) => setTimeout(done, 50));
    return listening;
  });
  expect(left).toBe(-2);
});
