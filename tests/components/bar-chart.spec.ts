import { expect, openExample, test, versions } from "../support/example.ts";

test.use({ hasTouch: true });

// The record cannot target a particular column or inspect its spoken value.
// Both the HTML script and React must keep the plot in step with the table.
for (const version of versions) {
  test(`${version}: inspect the supplied order from either reading edge`, async ({ page }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "bar-chart", version, { language, width: 320 });
      const plot = page.getByRole("slider");
      const rtl = language === "ar";
      await plot.press("Home");
      await expect(plot).toHaveAttribute(
        "aria-valuetext",
        rtl ? "١ يونيو · ١٢ لتر" : "1 June · 12 L",
      );
      await plot.press(rtl ? "ArrowLeft" : "ArrowRight");
      await expect(plot).toHaveAttribute(
        "aria-valuetext",
        rtl ? "٢ يونيو · ٠ لتر" : "2 June · 0 L",
      );
      await plot.press("End");
      await expect(plot).toHaveAttribute(
        "aria-valuetext",
        rtl ? "٧ يونيو · ٨ لتر" : "7 June · 8 L",
      );
      // A zero bar has no ink. Its entire column must still accept a tap.
      const { width } = (await plot.boundingBox())!;
      await plot.tap({ position: { x: (width * (rtl ? 5.5 : 1.5)) / 7, y: 4 } });
      await expect(plot).toHaveAttribute(
        "aria-valuetext",
        rtl ? "٢ يونيو · ٠ لتر" : "2 June · 0 L",
      );
      await plot.hover({ position: { x: rtl ? width - 3 : 3, y: 4 } });
      await expect(plot).toHaveAttribute(
        "aria-valuetext",
        rtl ? "١ يونيو · ١٢ لتر" : "1 June · 12 L",
      );
    }
  });
}

// Only HTML apps update the chart by editing its table directly.
test("HTML clears and restores the plot as readings change", async ({ page }) => {
  for (const example of ["compact", "zero"]) {
    await openExample(page, "bar-chart", "html", { example, width: 320 });
    await expect(page.getByRole("slider")).toBeVisible();
    await page.locator("tbody").evaluate((body) => body.replaceChildren());
    await expect(page.getByRole("slider")).toHaveCount(0);
    await expect(page.getByText("No readings yet")).toBeVisible();
  }

  await openExample(page, "bar-chart", "html", { width: 320 });
  await page.getByRole("button").click();
  const body = page.locator("tbody");
  const row = await body.evaluateHandle((body) => {
    const row = (body as HTMLTableSectionElement).rows[0]!;
    body.replaceChildren();
    return row;
  });
  await expect(page.getByRole("slider")).toHaveCount(0);
  await expect(page.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByText("No readings yet")).toBeVisible();

  const label = "MonthlyReadingsForAllProductsOverThePreviousThreeYears";
  await body.evaluate(
    (body, { row, label }) => {
      row.cells[0]!.textContent = label;
      body.append(row);
    },
    { row, label },
  );
  await expect(page.getByRole("slider")).toHaveAttribute("aria-valuetext", label + " · 12 L");
  await expect(page.getByRole("rowheader")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
