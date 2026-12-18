import { expect, openExample, test, versions } from "../support/example.ts";

const pdf = (name: string, size = 1000) => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.alloc(size),
});

for (const version of versions) {
  test(`${version}: chosen files upload, a rejected one says what is allowed, and a failed one is retried by keyboard`, async ({
    page,
  }) => {
    await openExample(page, "file-upload", version);
    // Everything read out, as it is said: what breaks in is marked "!".
    await page.evaluate(() => {
      (window as unknown as { said: string[] }).said = [];
      new MutationObserver((changes) => {
        for (const { target } of changes) {
          const region = target instanceof Element ? target : target.parentElement;
          if (region?.matches('[role="status"], [role="alert"]') && region.textContent) {
            const urgent = region.getAttribute("role") === "alert" ? "! " : "";
            (window as unknown as { said: string[] }).said.push(urgent + region.textContent);
          }
        }
      }).observe(document.body, { subtree: true, childList: true, characterData: true });
    });

    const chooser = page.getByRole("button", { name: "Receipts" });
    await chooser.setInputFiles([
      pdf("hotel.pdf"),
      { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") },
      pdf("unstable-taxi.pdf"),
    ]);

    const row = (name: string) => page.getByRole("listitem").filter({ hasText: name });
    await expect(row("notes.txt")).toContainText("Choose a PDF or PNG of up to 2 MB");
    await expect(row("hotel.pdf").getByRole("progressbar")).toBeVisible();
    await expect(row("hotel.pdf")).toContainText("Uploaded");
    await expect(row("unstable-taxi.pdf")).toContainText("The connection was lost");

    // The rejected file is not sent with the form.
    expect(await chooser.evaluate((input: HTMLInputElement) => input.files!.length)).toBe(2);

    // Each button says which file it is for.
    await row("unstable-taxi.pdf")
      .getByRole("button", { name: "Retry unstable-taxi.pdf", exact: true })
      .focus();
    await page.keyboard.press("Enter");
    await expect(row("unstable-taxi.pdf").getByRole("progressbar")).toBeVisible();
    await expect(row("unstable-taxi.pdf").getByRole("button", { name: "Remove" })).toBeFocused();
    await expect(row("unstable-taxi.pdf")).toContainText("Uploaded");

    await expect
      .poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said))
      .toEqual(
        expect.arrayContaining([
          "hotel.pdf: Uploading",
          "hotel.pdf: Uploaded",
          "! notes.txt: Choose a PDF or PNG of up to 2 MB",
          "! unstable-taxi.pdf: The connection was lost",
        ]),
      );
    const said = await page.evaluate(() => (window as unknown as { said: string[] }).said);
    expect(said.filter((text) => /\d+%|\b(25|50|75)\b/.test(text))).toEqual([]);
  });

  test(`${version}: removing a file by keyboard moves the focus to the next, then back to the chooser`, async ({
    page,
  }) => {
    await openExample(page, "file-upload", version);
    const chooser = page.getByRole("button", { name: "Receipts" });
    await chooser.setInputFiles([pdf("a.pdf"), pdf("b.pdf")]);
    const remove = page.getByRole("button", { name: "Remove" });
    await expect(remove).toHaveCount(2);

    await remove.first().focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(remove.first()).toBeFocused();
    expect(await chooser.evaluate((input: HTMLInputElement) => input.files![0]?.name)).toBe(
      "b.pdf",
    );

    await page.keyboard.press("Space");
    await expect(page.getByRole("listitem")).toHaveCount(0);
    await expect(chooser).toBeFocused();
    expect(await chooser.evaluate((input: HTMLInputElement) => input.files!.length)).toBe(0);
  });

  test(`${version}: the focus stays on a file's button while its upload goes on`, async ({
    page,
  }) => {
    await openExample(page, "file-upload", version);
    await page.getByRole("button", { name: "Receipts" }).setInputFiles([pdf("hotel.pdf")]);
    const remove = page.getByRole("button", { name: "Remove hotel.pdf" });
    await remove.focus();
    await expect(page.getByRole("listitem")).toContainText("Uploaded");
    await expect(remove).toBeFocused();
  });
}
