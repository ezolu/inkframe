import type { ComponentRecord, Part } from "../../component-record.ts";

const copy: Part = { role: "button", name: "Copy" };
const move: Part = { role: "button", name: "Move" };

export default {
  category: "Actions",
  use: "Joins a few buttons that do something to the same thing.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "What the buttons are for, in the page's language. It has to have this, or aria-labelledby with the id of a text that says it",
      html: 'aria-label, with role="group"',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "Buttons and icon buttons, in the order they are read, with nothing between them",
      html: "The buttons inside it",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the group's",
      html: "class, after ink-button-group",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "Ready to be used" },
    {
      name: "focus",
      means: "The keyboard is on one of them",
      do: [{ focus: copy }, { press: "Tab" }],
    },
    { name: "states", means: "One is disabled, and one is loading", example: "states" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the first button", then: { focus: copy } },
    { keys: "Tab", from: copy, does: "Moves to the next button", then: { focus: move } },
    { keys: "Shift+Tab", from: move, does: "Moves to the one before", then: { focus: copy } },
    { keys: "Enter", from: move, does: "Presses that button", then: { event: "click" } },
  ],
  pointer: [{ click: move, does: "Presses that button", then: { event: "click" } }],
  accessibility: [
    "A screen reader says the name of the group before the first button, so a button need not repeat it.",
    "The first button is where the line starts, on the right in Arabic and Urdu. The keyboard goes through them in the same order.",
    "Each button is 44px wide or more, so that a finger hits the right one.",
  ],
  recommended: [
    "Two to four actions on one thing, all of one size, such as copy, move and print.",
    "Steps along a line, such as back and forward.",
  ],
  mistakes: [
    "Cancel and Save joined together. They are opposites: leave a space between them.",
    "A choice of one out of several. A group does not say which one is chosen.",
    "More buttons than fit on a phone. A group stays on one line.",
  ],
  examples: {
    example: {
      shows: "Three things to do with a page",
      tree: `- group "Page":
  - button "Copy"
  - button "Move"
  - button "Print"`,
    },
    icons: {
      shows: "Icon buttons alone",
      tree: `- group "Steps":
  - button "Step back"
  - button "Start again"
  - button "Step forward"`,
    },
    states: {
      shows: "One that cannot be pressed, one that is loading and one that deletes",
      tree: `- group "Page":
  - button "Copy" [disabled]
  - button "Move" [disabled]
  - button "Delete"`,
    },
  },
  text: {
    Page: { ar: "الصفحة", ur: "صفحہ" },
    Copy: { ar: "نسخ", ur: "نقل" },
    Move: {
      ar: "نقل",
      ur: "منتقل کریں",
      long: {
        en: "Move to another folder",
        ar: "النقل إلى مجلد آخر",
        ur: "دوسرے فولڈر میں منتقل کریں",
      },
    },
    Print: { ar: "طباعة", ur: "پرنٹ کریں" },
    Delete: { ar: "حذف", ur: "حذف کریں" },
    Moving: { ar: "جارٍ النقل", ur: "منتقل ہو رہا ہے" },
    Steps: { ar: "الخطوات", ur: "مراحل" },
    "Step back": { ar: "خطوة إلى الخلف", ur: "ایک قدم پیچھے" },
    "Start again": { ar: "البدء من جديد", ur: "دوبارہ شروع کریں" },
    "Step forward": { ar: "خطوة إلى الأمام", ur: "ایک قدم آگے" },
  },
} satisfies ComponentRecord;
