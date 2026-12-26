import type { ComponentRecord, Part } from "../../component-record.ts";

const commands: Part = { role: "button", name: "Commands" };
const search: Part = { role: "combobox", name: "Search commands" };
const opened = [{ click: commands }];

const open = `
- dialog "Commands":
  - combobox "Search commands" [expanded]
  - listbox "Search commands":
    - option "New bed" [selected]
    - option "Sow seeds"
    - option "Water every bed"
    - option "Record a harvest"
    - option "Open settings"`;

export default {
  category: "Overlays",
  use: "Finds an action of the product by its name and does it, from anywhere, without the mouse.",
  properties: [
    {
      name: "commands",
      type: "{ value: string; label: string; disabled?: boolean }[]",
      use: "What can be done. The product supplies them",
      html: 'option elements, with value and label, of the datalist of an ink-combobox with data-inline, in a dialog of class="ink-dialog ink-command-palette"',
    },
    {
      name: "label",
      type: "string",
      use: "The name of the palette and of the button that opens it",
      html: "aria-label on the dialog, and the button's text. The button has data-ink-opens with the dialog's id",
    },
    {
      name: "searchLabel",
      type: "string",
      use: "The name of its search field",
      html: "aria-label on the input",
    },
    {
      name: "shortcut",
      type: "string | false",
      default: '"Mod+K"',
      use: "The keys that open it, where Mod is Command on Apple's computers and Control elsewhere. false turns them off",
      html: "data-ink-shortcut on the dialog, left out for none. The script shows it in the button's ink-command-palette-shortcut and its aria-keyshortcuts",
    },
    {
      name: "combobox",
      type: "{ loading?, error?, loadingLabel?, noResultsLabel?, resultLabel?, resultsLabel? }",
      use: "What its search field says, as a combobox's",
      html: "The same data attributes on its ink-combobox",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-command-palette",
    },
  ],
  events: [
    {
      when: "A command is chosen, which closes the palette",
      html: "close on the dialog, whose returnValue is the command's value",
      react: "onCommand(value)",
    },
  ],
  states: [
    { name: "rest", means: "The button that opens it, with its shortcut" },
    { name: "open", means: "Every command, and the first one ready for Enter", do: opened },
    {
      name: "filtered",
      means: "The commands that hold what is typed",
      do: [...opened, { fill: search, with: "bed" }],
    },
    {
      name: "no-results",
      means: "No command holds what is typed",
      do: [...opened, { fill: search, with: "zz" }],
    },
    {
      name: "focus",
      means: "The keyboard is on the button that opens it",
      do: [{ press: "Tab" }],
    },
    {
      name: "hover",
      means: "The pointer is over the button that opens it",
      do: [{ hover: { role: "button", name: "Commands" } }],
    },
  ],
  keyboard: [
    {
      keys: "Control+K",
      does: "Opens it from anywhere, with the focus in its search field",
      then: { focus: search, tree: open },
    },
    {
      keys: "Enter",
      from: commands,
      does: "Opens it, with the focus in its search field",
      then: { focus: search },
    },
    {
      keys: "ArrowDown",
      after: opened,
      from: search,
      does: "Moves to the next command",
      then: { focus: search, tree: '- option "Sow seeds" [selected]' },
    },
    {
      keys: "Enter",
      after: [...opened, { fill: search, with: "sow" }],
      from: search,
      does: "Does the command that is chosen, closes the palette and gives the focus back",
      then: { focus: commands, tree: '- button "Commands"' },
    },
    {
      keys: "Escape",
      after: opened,
      from: search,
      does: "Closes it, and gives the focus back to what had it",
      then: { focus: commands, tree: '- button "Commands"' },
    },
  ],
  pointer: [
    {
      click: { role: "option", name: "Record a harvest" },
      after: opened,
      does: "Does the command, and closes the palette",
      then: { focus: commands },
    },
  ],
  accessibility: [
    "Give every command a label that starts with what it does, so that typing finds it.",
    "Keep its button on the page: a shortcut alone is found by few.",
    "Choose a shortcut that the browser and screen readers do not use, or turn it off.",
  ],
  recommended: [
    "An app with many pages and actions, for people who use it every day.",
    "A way to the same actions as the menus and buttons, never the only way.",
  ],
  mistakes: [
    "Commands that only the palette has.",
    "A shortcut without a button: it can be neither found nor used by touch.",
  ],
  examples: {
    example: { shows: "The commands of a garden planner", tree: `- button "Commands"` },
  },
  text: {
    Commands: {
      ar: "الأوامر",
      ur: "احکامات",
      long: {
        en: "Everything you can do in the planner",
        ar: "كل ما يمكنك فعله في المخطط",
        ur: "منصوبہ ساز میں آپ جو کچھ کر سکتے ہیں",
      },
    },
    "Search commands": { ar: "ابحث في الأوامر", ur: "احکامات تلاش کریں" },
    "New bed": { ar: "حوض جديد", ur: "نئی کیاری" },
    "Sow seeds": { ar: "بذر البذور", ur: "بیج بوئیں" },
    "Water every bed": { ar: "اسقِ كل الأحواض", ur: "ہر کیاری کو پانی دیں" },
    "Record a harvest": { ar: "سجّل حصادًا", ur: "فصل درج کریں" },
    "Open settings": { ar: "افتح الإعدادات", ur: "ترتیبات کھولیں" },
    "No results": { ar: "لا توجد نتائج", ur: "کوئی نتیجہ نہیں" },
    "Ctrl+K": { ar: "Ctrl+K", ur: "Ctrl+K" },
  },
} satisfies ComponentRecord;
