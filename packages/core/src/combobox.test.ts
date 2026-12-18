import { expect, test } from "vite-plus/test";
import { describeShortcut, isShortcut, matches } from "./combobox.ts";

test("an option matches what is typed anywhere in it, whatever the case", () => {
  expect(matches("Sweet basil", "BAS")).toBe(true);
  expect(matches("Sweet basil", "mint")).toBe(false);
  expect(matches("Sweet basil", "  ")).toBe(true);
});

test("accents and Arabic vowel marks are not needed to find an option", () => {
  expect(matches("Crème fraîche", "creme")).toBe(true);
  expect(matches("رَيْحَان", "ريحان")).toBe(true);
  expect(matches("ريحان", "رَيحان")).toBe(true);
});

test("Arabic and Urdu letters that look alike find each other", () => {
  // Urdu's kaf and yeh, and Arabic's, are typed on different keyboards.
  expect(matches("پودینہ", "پودينہ")).toBe(true);
  expect(matches("كزبرة", "کزبرة")).toBe(true);
  expect(matches("أرض", "ارض")).toBe(true);
});

const key = (init: KeyboardEventInit & { key: string }) =>
  ({ metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...init }) as KeyboardEvent;

test("Mod in a shortcut is Command on Apple's computers and Control elsewhere", () => {
  expect(isShortcut("Mod+K", key({ key: "k", metaKey: true }), true)).toBe(true);
  expect(isShortcut("Mod+K", key({ key: "k", ctrlKey: true }), true)).toBe(false);
  expect(isShortcut("Mod+K", key({ key: "k", ctrlKey: true }), false)).toBe(true);
  expect(isShortcut("Mod+K", key({ key: "k" }), false)).toBe(false);
  expect(
    isShortcut("Control+Shift+P", key({ key: "P", ctrlKey: true, shiftKey: true }), true),
  ).toBe(true);
});

test("a shortcut is the same key on any keyboard layout, as Ctrl+K is on an Arabic one", () => {
  // The key that is K in English writes ن in Arabic and л in Russian.
  expect(isShortcut("Mod+K", key({ key: "ن", code: "KeyK", ctrlKey: true }), false)).toBe(true);
  expect(isShortcut("Mod+K", key({ key: "л", code: "KeyK", metaKey: true }), true)).toBe(true);
  expect(isShortcut("Mod+1", key({ key: "١", code: "Digit1", ctrlKey: true }), false)).toBe(true);
  expect(isShortcut("Mod+K", key({ key: "ن", code: "KeyJ", ctrlKey: true }), false)).toBe(false);
  // Dvorak writes Latin letters elsewhere: its own K is the shortcut, and not the key there.
  expect(isShortcut("Mod+K", key({ key: "t", code: "KeyK", ctrlKey: true }), false)).toBe(false);
  expect(isShortcut("Mod+K", key({ key: "k", code: "KeyV", ctrlKey: true }), false)).toBe(true);
});

test("a shortcut is said and shown as each computer writes it", () => {
  expect(describeShortcut("Mod+K", true)).toEqual({ aria: "Meta+K", shown: "⌘K" });
  expect(describeShortcut("Mod+K", false)).toEqual({ aria: "Control+K", shown: "Ctrl+K" });
  expect(describeShortcut("Control+Shift+p", false)).toEqual({
    aria: "Control+Shift+P",
    shown: "Ctrl+Shift+P",
  });
});
