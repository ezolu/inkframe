import type { ComponentRecord, Part } from "../../component-record.ts";

const save: Part = { role: "button", name: "Save changes" };

export default {
  use: "Does something on this page, such as saving a form.",
  properties: [
    {
      name: "type",
      type: '"button" | "submit" | "reset"',
      default: '"button"',
      use: "Whether it also submits or resets the form it is in",
      html: 'type="button"',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the button's",
      html: "class, after ink-button",
    },
  ],
  events: [
    { when: "It is clicked, tapped, or pressed with a key", html: "click", react: "onClick" },
  ],
  states: [
    { name: "rest", means: "Ready to be pressed" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: save }] },
    { name: "focus", means: "The keyboard is on it", do: [{ press: "Tab" }] },
    { name: "active", means: "It is being pressed", do: [{ hold: save }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the button", then: { focus: save } },
    { keys: "Enter", from: save, does: "Presses it", then: { focus: save, event: "click" } },
    { keys: "Space", from: save, does: "Presses it", then: { focus: save, event: "click" } },
  ],
  pointer: [{ click: save, does: "Presses it", then: { event: "click" } }],
  accessibility: [
    "The label says what happens, and makes sense when it is read out alone.",
    "A finger can hit it within 44px, though it is 36px tall. Keep other controls out of that area.",
  ],
  recommended: ["The one main action of a page, a form or a dialog."],
  mistakes: [
    "Two main actions side by side: nobody can tell which one matters.",
    "A button that goes to another page. Use a link, which can be opened in a new tab.",
    'A button in an HTML form without type="button". It submits the form.',
  ],
  examples: {
    example: { shows: "The main action of a form", tree: '- button "Save changes"' },
  },
  text: {
    "Save changes": {
      ar: "حفظ التغييرات",
      ur: "تبدیلیاں محفوظ کریں",
      long: {
        en: "Save the changes and tell everyone who follows this page",
        ar: "حفظ التغييرات وإبلاغ كل من يتابع هذه الصفحة",
        ur: "تبدیلیاں محفوظ کریں اور اس صفحے کو فالو کرنے والے ہر شخص کو بتائیں",
      },
    },
  },
} satisfies ComponentRecord;
