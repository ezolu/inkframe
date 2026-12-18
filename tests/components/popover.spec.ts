import { expect, openExample, test, versions } from "../support/example.ts";

test("html: opened, closed and opened again at once, it follows the page with one listener", async ({
  page,
}) => {
  await openExample(page, "popover", "html");
  const listening = await page.evaluate(async () => {
    // What the window listens for, of scrolling and of its size.
    let count = 0;
    const [add, remove] = [window.addEventListener, window.removeEventListener];
    window.addEventListener = function (...args: Parameters<typeof add>) {
      if (args[0] === "scroll" || args[0] === "resize") count++;
      return add.apply(this, args);
    };
    window.removeEventListener = function (...args: Parameters<typeof remove>) {
      if (args[0] === "scroll" || args[0] === "resize") count--;
      return remove.apply(this, args);
    };
    const popover = document.getElementById("watering")!;
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    // Within one frame, as a quick double click on its button does.
    popover.showPopover();
    popover.hidePopover();
    popover.showPopover();
    await frame();
    await frame();
    const open = count;
    popover.hidePopover();
    return { open, closed: count };
  });
  expect(listening).toEqual({ open: 2, closed: 0 });
});

for (const version of versions) {
  test(`${version}: its button keeps an id of its own, which names the popover`, async ({
    page,
  }) => {
    await openExample(page, "popover", version);
    const trigger = page.getByRole("button", { name: "Watering" });
    await expect(trigger).toHaveAttribute("id", "watering-trigger");
    await trigger.click();
    await expect(page.getByRole("dialog", { name: "Watering" })).toBeVisible();
  });
}
