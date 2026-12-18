import { expect, openExample, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`${version}: a picture covers the initials, and one that does not load leaves them`, async ({
    page,
  }) => {
    await openExample(page, "avatar", version);
    const shown = (name: string) =>
      page
        .getByRole("img", { name })
        .evaluate((avatar) =>
          [...avatar.querySelectorAll("img")].some((picture) => picture.checkVisibility()),
        );
    expect(await shown("Amina Yusuf")).toBe(true);
    expect(await shown("Tomás Reyes")).toBe(false);
    expect(await shown("Lena Park")).toBe(false);
    await expect(page.getByRole("img", { name: "Tomás Reyes" })).toContainText("TR");
  });
}
