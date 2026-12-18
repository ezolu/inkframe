import { expect, test } from "vite-plus/test";
import { shortcutKeys } from "./script.ts";

test("Mod is Command on Apple's computers and Control elsewhere", () => {
  expect(shortcutKeys("Mod+K", true)).toEqual([
    { shown: "⌘", said: "Command" },
    { shown: "K", said: "K" },
  ]);
  expect(shortcutKeys("Mod+K", false)).toEqual([
    { shown: "Ctrl", said: "Control" },
    { shown: "K", said: "K" },
  ]);
});

test("Alt and Shift take Apple's symbols, and are said by name", () => {
  expect(shortcutKeys("Alt+Shift+p", true)).toEqual([
    { shown: "⌥", said: "Option" },
    { shown: "⇧", said: "Shift" },
    { shown: "P", said: "P" },
  ]);
  expect(shortcutKeys("Alt+Shift+Enter", false)).toEqual([
    { shown: "Alt", said: "Alt" },
    { shown: "Shift", said: "Shift" },
    { shown: "Enter", said: "Enter" },
  ]);
});
