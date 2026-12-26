import type { ComponentRecord, Part } from "../../component-record.ts";

const copy: Part = { role: "button", name: "Copy key" };

export default {
  category: "Actions",
  use: "Copies a value, such as a key or a command, so that nobody has to select it by hand.",
  properties: [
    {
      name: "value",
      type: "string",
      use: "What it copies, exactly",
      html: "data-copy, or data-copy-from naming the id of the element whose text it copies",
    },
    {
      name: "aria-label",
      type: "string",
      use: "What it copies, such as Copy key, in the page's language",
      html: "aria-label, on a compact icon button with the class ink-copy-button, holding the copy icon and the check icon",
    },
    {
      name: "copiedLabel",
      type: "string",
      default: '"Copied"',
      use: "What a screen reader hears once it has copied, in the page's language",
      html: "data-copied-label",
    },
    {
      name: "failedLabel",
      type: "string",
      default: '"Could not copy. Select the text to copy it"',
      use: "What it hears, at once, when the browser would not copy",
      html: "data-failed-label",
    },
  ],
  events: [{ when: "It is pressed, before it copies", html: "click", react: "onClick" }],
  states: [
    { name: "rest", means: "A key, and the button that copies it" },
    { name: "focus", means: "The keyboard is on the button", do: [{ focus: copy }] },
    {
      name: "copied",
      kind: "success",
      means: "It has just copied, and shows a tick",
      do: [{ click: copy }],
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Goes to the button. Enter or Space copies",
      then: { focus: copy },
    },
  ],
  accessibility: [
    "Its name says what it copies. A screen reader hears that it copied, or at once that it could not.",
    "The value stays on the page as text, so it can still be selected where a browser cannot copy.",
  ],
  recommended: ["Beside a key, a link or a command that a person pastes somewhere else."],
  mistakes: ["A secret that is not shown. Say what it copies, and show it, or leave it out."],
  examples: {
    example: {
      shows: "A key, and a button that copies it",
      tree: `
- paragraph:
  - text: Your key is
  - code: ink_live_4f9a2c7e
  - button "Copy key"`,
    },
  },
  text: {
    "Your key is": {
      ar: "مفتاحك هو",
      ur: "آپ کی کلید ہے",
      long: {
        en: "The key that your app sends with every request is",
        ar: "المفتاح الذي يرسله تطبيقك مع كل طلب هو",
        ur: "وہ کلید جو آپ کی ایپ ہر درخواست کے ساتھ بھیجتی ہے",
      },
    },
    "Copy key": { ar: "انسخ المفتاح", ur: "کلید کاپی کریں" },
    ink_live_4f9a2c7e: { ar: "ink_live_4f9a2c7e", ur: "ink_live_4f9a2c7e" },
  },
} satisfies ComponentRecord;
