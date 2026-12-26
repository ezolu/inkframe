// The catalogue of the release an app uses, chosen among the two sample releases
// that tests/sample-releases.ts makes.
import { violations } from "../checks/wcag.ts";
import { appearances, expect, setAppearance, test } from "../support/example.ts";
import { earlierButton, newInLatest, samples } from "../sample-releases.ts";

const { earlier, latest } = samples;
const site = "/releases/";

test("the latest stable release opens, on the page that was asked for", async ({ page: tab }) => {
  await tab.goto(`${site}?component=button`);

  await expect(tab).toHaveURL(`${site}${latest}/?component=button`);
  await expect(tab.getByRole("link", { name: `InkFrame ${latest}` })).toBeVisible();
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("button");
});

test("choosing a release changes the previews, examples and metadata together", async ({
  page: tab,
}) => {
  await tab.goto(`${site}${latest}/`);
  const components = tab.getByRole("list", { name: "Components" });
  await expect(components.getByRole("link", { name: newInLatest, exact: true })).toBeVisible();
  await components.getByRole("link", { name: "button", exact: true }).click();
  const example = tab.getByRole("region", { name: "The main action of a form", exact: true });
  const shown = example.frameLocator('iframe[title="Preview of the HTML"]');
  await expect(shown.getByRole("button", { name: "Save changes" })).toBeVisible();
  await expect(tab.getByText("Deprecated since 1.1.0: Action. Use Button.")).toBeVisible();

  await tab.getByRole("button", { name: `Release ${latest}` }).click();
  await expect(tab.getByRole("menuitem", { name: `${latest} (latest)` })).toBeVisible();
  await tab.getByRole("menuitem", { name: earlier, exact: true }).click();

  await expect(tab).toHaveURL(`${site}${earlier}/?component=button`);
  await expect(tab.getByRole("link", { name: `InkFrame ${earlier}` })).toBeVisible();
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("button");
  // The previews and the examples to copy are this release's.
  await expect(shown.getByRole("button", { name: earlierButton })).toBeVisible();
  await expect(tab.getByText("Deprecated since 1.1.0: Action. Use Button.")).toHaveCount(0);
  await expect(example.getByRole("code").first()).toContainText(earlierButton);
  await example.getByRole("tab", { name: "React" }).click();
  await expect(
    example
      .frameLocator('iframe[title="Preview of the React"]')
      .getByRole("button", { name: earlierButton }),
  ).toBeVisible();
  await example.getByRole("tab", { name: "HTML" }).click();
  // Each preview is a page of this release's own catalogue.
  const preview = tab.locator('iframe[title="Preview of the HTML"]').first();
  await expect(preview).toHaveAttribute("src", /^preview\.html\?/);
  expect(
    await preview.evaluate((frame: HTMLIFrameElement) => frame.contentWindow!.location.pathname),
  ).toBe(`${site}${earlier}/preview.html`);
  await tab.getByRole("link", { name: `InkFrame ${earlier}` }).click();
  await expect(
    tab
      .getByRole("list", { name: "Components" })
      .getByRole("link", { name: "button", exact: true }),
  ).toBeVisible();
  await expect(
    tab
      .getByRole("list", { name: "Components" })
      .getByRole("link", { name: newInLatest, exact: true }),
  ).toHaveCount(0);
});

test("a component that a release has not got is said to be missing there", async ({
  page: tab,
}) => {
  await tab.goto(`${site}${earlier}/?component=${newInLatest}`);

  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("No such component");
  await expect(
    tab.getByText(`InkFrame ${earlier} has no component named ${newInLatest}.`),
  ).toBeVisible();
  await tab
    .getByRole("list", { name: `Releases with ${newInLatest}` })
    .getByRole("link", { name: `InkFrame ${latest}` })
    .click();
  await expect(tab).toHaveURL(`${site}${latest}/?component=${newInLatest}`);
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText(newInLatest);
});

test("a catalogue of one release offers no other", async ({ page: tab }) => {
  await tab.goto("/catalogue/");
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText(/Component\s*catalogue/);
  await expect(tab.getByRole("button", { name: /^Release / })).toHaveCount(0);
});

for (const appearance of appearances) {
  test(`choosing a release meets WCAG 2.2 AA, ${appearance}`, async ({ page: tab }) => {
    await setAppearance(tab, appearance);
    await tab.goto(`${site}${earlier}/?component=${newInLatest}`);
    await expect(tab.getByRole("link", { name: `InkFrame ${latest}` }).last()).toBeVisible();
    expect(await violations(tab), "missing").toEqual([]);
    await tab.getByRole("button", { name: `Release ${earlier}` }).click();
    await expect(tab.getByRole("menuitem").first()).toBeVisible();
    expect(await violations(tab), "menu").toEqual([]);
  });
}

test("a shared component link keeps the release and the preview conditions", async ({
  page: tab,
}) => {
  await tab.goto(`${site}components/button/?version=react`);
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("button");
  const example = tab.getByRole("region", { name: "The main action of a form", exact: true });
  const frame = example.frameLocator('iframe[title="Preview of the React"]');
  await expect(frame.getByRole("button", { name: "Save changes" })).toBeVisible();
  await tab.getByRole("button", { name: `Release ${latest}` }).click();
  await tab.getByRole("menuitem", { name: earlier, exact: true }).click();
  await expect(frame.getByRole("button", { name: earlierButton })).toBeVisible();
});
