import { expect, test, versions } from "../support/example.ts";

for (const version of versions) {
  test(`the ${version} app runs from the packed packages, on its own files alone`, async ({
    page,
  }) => {
    await page.goto(`/${version}/`);

    await expect(page.getByRole("button", { name: "Save changes" })).toHaveCSS(
      "background-color",
      "rgb(15, 118, 110)",
    );
  });
}
