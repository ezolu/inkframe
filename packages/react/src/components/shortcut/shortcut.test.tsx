import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Shortcut } from "./index.tsx";

test("a server, which cannot know the keyboard, names the keys of other computers", () => {
  expect(renderToStaticMarkup(<Shortcut keys="Mod+K" />)).toBe(
    '<kbd class="ink-shortcut" data-keys="Mod+K">' +
      '<kbd class="ink-shortcut-key"><span aria-hidden="true">Ctrl</span><span class="ink-shortcut-said">Control</span></kbd>' +
      '<span class="ink-shortcut-said">+</span><kbd class="ink-shortcut-key">K</kbd></kbd>',
  );
});

test("a symbol is hidden from a screen reader, which says the key's name", () => {
  expect(renderToStaticMarkup(<Shortcut keys="Mod+K" onApple />)).toContain(
    '<kbd class="ink-shortcut-key"><span aria-hidden="true">⌘</span><span class="ink-shortcut-said">Command</span></kbd>',
  );
});
