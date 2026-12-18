import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { MenuItem } from "../menu/index.tsx";
import { SplitButton } from "./index.tsx";

test("two halves with names of their own, and the menu outside the group", () => {
  const html = renderToStaticMarkup(
    <SplitButton aria-label="Saving" menuLabel="More ways to save" menu={<MenuItem>Copy</MenuItem>}>
      Save
    </SplitButton>,
  );
  expect(html).toMatch(/^<div class="ink-split-button"><div[^>]*role="group"[^>]*>/);
  expect(html).toMatch(/aria-label="Saving"/);
  expect(html).toMatch(/>Save<\/button>/);
  expect(html).toMatch(/<button[^>]*aria-haspopup="menu"[^>]*aria-label="More ways to save"/);
  // The group ends with its second half, so that both ends are round.
  expect(html).toMatch(/<\/svg><\/button><\/div><div role="menu"/);
});
