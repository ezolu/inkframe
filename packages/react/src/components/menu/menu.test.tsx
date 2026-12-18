import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Menu, MenuItem, MenuSeparator } from "./index.tsx";

test("its button opens it, says it is closed, and names it", () => {
  const html = renderToStaticMarkup(
    <Menu trigger={<button type="button">Bed actions</button>}>
      <MenuItem>Rename</MenuItem>
      <MenuSeparator />
      <MenuItem variant="destructive">Delete</MenuItem>
    </Menu>,
  );
  const menuId = /<div[^>]* id="([^"]+)"/.exec(html)![1];
  const buttonId = /<button[^>]* id="([^"]+)"/.exec(html)![1];
  expect(html).toMatch(new RegExp(`<button[^>]*popovertarget="${menuId}"`, "i"));
  expect(html).toMatch(/<button[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"/);
  expect(html).toMatch(new RegExp(`<div role="menu" aria-labelledby="${buttonId}"`));
  expect(html).toMatch(/<div[^>]*popover="auto"[^>]*class="ink-menu"/);
  expect(html).toContain(
    '<button type="button" role="menuitem" tabindex="-1" class="ink-menu-item">Rename</button>',
  );
  expect(html).toContain('data-variant="destructive"');
  expect(html).toContain('<hr role="separator" class="ink-menu-separator"/>');
});
