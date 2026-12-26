import type { ComponentRecord, Part } from "../../component-record.ts";

const edit: Part = { role: "button", name: "Edit page" };

export default {
  category: "Actions",
  use: "Does something that its icon alone says, where a label has no room.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "What it does, in the page's language. It has to have this, or aria-labelledby with the id of a text that says it",
      html: "aria-label",
    },
    {
      name: "variant",
      type: '"primary" | "quiet" | "destructive"',
      default: '"quiet"',
      use: "The main action, one beside it, or one that deletes",
      html: 'data-variant. Write "quiet" too: without it, the button is primary',
    },
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "32px, 36px or 44px either way. Give the icon the same size",
      html: "data-size",
    },
    {
      name: "disabled, loading, loadingLabel, type",
      type: "As a button has them",
      use: "The icon gives way to the spinner while it is loading",
      html: "As a button has them",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the button's",
      html: "class, after ink-button and ink-icon-button",
    },
  ],
  events: [
    { when: "It is clicked, tapped, or pressed with a key", html: "click", react: "onClick" },
  ],
  states: [
    { name: "rest", means: "Ready to be pressed" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: edit }] },
    { name: "focus", means: "The keyboard is on it", do: [{ press: "Tab" }] },
    { name: "active", means: "It is being pressed", do: [{ hold: edit }] },
    { name: "disabled", means: "It cannot be pressed now", example: "disabled" },
    { name: "loading", means: "What it started is still going on", example: "loading" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the button", then: { focus: edit } },
    { keys: "Enter", from: edit, does: "Presses it", then: { focus: edit, event: "click" } },
    { keys: "Space", from: edit, does: "Presses it", then: { focus: edit, event: "click" } },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  pointer: [{ click: edit, does: "Presses it", then: { event: "click" } }],
  accessibility: [
    "Its name is all that a screen reader says, so name what it does and to what: Edit page, and not Pencil.",
    "A finger can hit it within 44px, whatever its size. Leave 12px between two compact ones, or put them in a button group.",
  ],
  recommended: [
    "An action that people know by its icon and use often: edit, close, search.",
    "The end of a row, a toolbar, the corner of a dialog.",
  ],
  mistakes: [
    "An icon that people have to guess. Use a button with a label.",
    "The main action of a form as an icon alone.",
    "A name on the icon as well. The button's own is enough.",
  ],
  examples: {
    example: { shows: "A quiet action", tree: '- button "Edit page"' },
    variants: {
      shows: "The main action, a quiet one and one that deletes",
      tree: `- button "Add page"
- button "Edit page"
- button "Delete page"`,
    },
    sizes: {
      shows: "The three sizes, each with an icon of its own size",
      tree: `- button "Compact"
- button "Default"
- button "Comfortable"`,
    },
    disabled: { shows: "One that cannot be pressed", tree: '- button "Edit page" [disabled]' },
    loading: {
      shows: "One while what it started goes on",
      tree: '- button "Delete page" [disabled]',
    },
  },
  text: {
    "Edit page": {
      ar: "تعديل الصفحة",
      ur: "صفحے میں ترمیم کریں",
      long: {
        en: "Edit the page and tell everyone who follows it",
        ar: "تعديل الصفحة وإبلاغ كل من يتابعها",
        ur: "صفحے میں ترمیم کریں اور اسے فالو کرنے والے ہر شخص کو بتائیں",
      },
    },
    "Add page": { ar: "إضافة صفحة", ur: "صفحہ شامل کریں" },
    "Delete page": { ar: "حذف الصفحة", ur: "صفحہ حذف کریں" },
    Deleting: { ar: "جارٍ الحذف", ur: "حذف ہو رہا ہے" },
    Compact: { ar: "مضغوط", ur: "مختصر" },
    Default: { ar: "افتراضي", ur: "طے شدہ" },
    Comfortable: { ar: "مريح", ur: "آرام دہ" },
  },
} satisfies ComponentRecord;
