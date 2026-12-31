import { exampleUrl, expect, languages, openExample, test, versions } from "../support/example.ts";
import { addLongWords, giveRoom, layoutOf, misplaced, partsIn } from "../support/layout.ts";

for (const version of versions) {
  test(`${version}: a list and its detail share the panel from 816px, even on a wider screen`, async ({
    page,
  }) => {
    for (const example of ["list", "detail"]) {
      await openExample(page, "split-panel", version, { example });
      const list = page.getByRole("navigation", { name: "Members" });
      const detail = page.getByRole("heading", {
        name: example === "list" ? "Choose a member" : "Tomás Reyes",
      });
      const back = page.getByRole("link", { name: "Back to members" });

      await giveRoom(page, 815);
      await expect(list).toHaveCount(example === "list" ? 1 : 0);
      await expect(detail).toHaveCount(example === "detail" ? 1 : 0);
      await expect(back).toHaveCount(example === "detail" ? 1 : 0);
      expect((await partsIn(layoutOf(page))).map((pane) => pane.width)).toEqual(
        example === "list" ? [815, 0] : [0, 815],
      );

      await giveRoom(page, 816);
      await expect(list).toBeVisible();
      await expect(detail).toBeVisible();
      await expect(back).toHaveCount(0);
      const [first, second] = await partsIn(layoutOf(page));
      expect(first!.y).toBe(second!.y);
      expect(first!.width).toBeCloseTo(800 / 3, 1);
    }
  });

  test(`${version}: its panes are side by side where there is room, the first one at the start`, async ({
    page,
  }) => {
    for (const language of ["en", "ar"] as const) {
      await openExample(page, "split-panel", version, { language });
      for (const room of [641, 1000]) {
        await giveRoom(page, room);
        const [first, second] = await partsIn(layoutOf(page));
        const half = (room - 16) / 2;
        expect(first!.width, `${room}px`).toBeCloseTo(half, 1);
        expect(second!.width, `${room}px`).toBeCloseTo(half, 1);
        expect([second!.y, second!.height]).toEqual([first!.y, first!.height]);
        expect(first!.x < second!.x, language).toBe(language === "en");
      }
    }
  });

  test(`${version}: its panes are under each other in a narrow column of a wide screen`, async ({
    page,
  }) => {
    for (const example of ["example", "uneven"]) {
      await openExample(page, "split-panel", version, { example });
      const space = example === "example" ? 16 : 32;
      for (const room of [639, 300]) {
        await giveRoom(page, room);
        const [first, second] = await partsIn(layoutOf(page));
        expect([first!.width, second!.width], `${room}px`).toEqual([room, room]);
        expect(second!.y - first!.y - first!.height).toBeCloseTo(space, 1);
      }
    }
  });

  test(`${version}: one pane can be twice as wide as the other`, async ({ page }) => {
    await openExample(page, "split-panel", version, { example: "uneven" });
    const panel = layoutOf(page);
    for (const room of [641, 932]) {
      await giveRoom(page, room);
      await panel.evaluate((element) => element.setAttribute("data-wider", "end"));
      const [text, form] = await partsIn(panel);
      expect(text!.width).toBeCloseTo((room - 32) / 3, 1);
      expect(form!.width).toBeCloseTo(((room - 32) * 2) / 3, 1);
      await panel.evaluate((element) => element.setAttribute("data-wider", "start"));
      expect((await partsIn(panel))[0]!.width).toBeCloseTo(form!.width, 1);
    }
  });

  test(`${version}: a pane without another has all the room`, async ({ page }) => {
    await openExample(page, "split-panel", version);
    await layoutOf(page).evaluate((element) => element.lastElementChild!.remove());
    await giveRoom(page, 900);
    expect((await partsIn(layoutOf(page)))[0]!.width).toBe(900);
  });

  test(`${version}: the longest word stays inside`, async ({ page }) => {
    for (const language of languages) {
      for (const example of ["example", "uneven"]) {
        await openExample(page, "split-panel", version, { example, language });
        await addLongWords(page);
        for (const room of [260, 660]) {
          await giveRoom(page, room);
          expect(await misplaced(page), `${example}, ${language}, ${room}px`).toEqual([]);
        }
      }
    }
  });
}

test.describe("html without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("a member link opens the detail page and the back link returns to the list", async ({
    page,
  }) => {
    // Serve the two examples at the addresses an app would handle.
    for (const [path, example] of [
      ["/members", "list"],
      ["/members/tomas", "detail"],
    ] as const) {
      const url = exampleUrl("split-panel", "html", { example });
      const html = await (await page.request.get(url)).text();
      await page.route(path, (route) =>
        route.fulfill({
          contentType: "text/html",
          body: html.replace("<head>", `<head><base href="${url}">`),
        }),
      );
    }
    await page.goto("/members");
    const member = page.getByRole("link", { name: "Tomás Reyes" });
    await member.click();
    const back = page.getByRole("link", { name: "Back to members" });
    await expect(back).toBeVisible();
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await back.click();
    await expect(member).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tomás Reyes" })).toHaveCount(0);
  });
});
