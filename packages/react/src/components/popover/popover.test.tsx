import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Popover } from "./index.tsx";

test("a closed popover, named by the button that opens it", () => {
  const html = renderToStaticMarkup(
    <Popover trigger={<button type="button">Watering</button>}>At six</Popover>,
  );
  const id = /<div[^>]* id="([^"]+)"/.exec(html)![1];
  const buttonId = /<button[^>]* id="([^"]+)"/.exec(html)![1];
  expect(html).toMatch(new RegExp(`popovertarget="${id}"`, "i"));
  expect(html).toMatch(/aria-haspopup="dialog" aria-expanded="false"/);
  expect(html).toMatch(new RegExp(`<div role="dialog" aria-labelledby="${buttonId}"`));
  expect(html).toMatch(/popover="auto" class="ink-popover">At six<\/div>$/);
});
