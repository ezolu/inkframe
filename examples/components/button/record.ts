import type { ComponentRecord, Part } from "../../component-record.ts";

const save: Part = { role: "button", name: "Save changes" };
const keep: Part = { role: "button", name: "Keep as draft" };
const remove: Part = { role: "button", name: "Delete page" };

export default {
  category: "Actions",
  featured: 1,
  use: "Does something on this page, such as saving a form.",
  properties: [
    {
      name: "variant",
      type: '"primary" | "quiet" | "destructive"',
      default: '"primary"',
      use: "The main action, one beside it, or one that deletes",
      html: "data-variant",
    },
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "32px, 36px or 44px high",
      html: "data-size",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "It cannot be pressed, nor reached with the keyboard",
      html: "disabled",
    },
    {
      name: "loading",
      type: "boolean",
      default: "false",
      use: "What it started is still going on. It can be reached, and does nothing",
      html: "data-loading with aria-disabled and aria-description, which setLoading of components/button puts there and takes away",
    },
    {
      name: "loadingLabel",
      type: "string",
      default: '"Loading"',
      use: "What is going on, in the page's language. A screen reader says it as it starts, and again on the button",
      html: "data-loading-label, which also starts the loading when the button sends a form",
    },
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
  variables: {
    "--ink-button-fill": "Its colour",
    "--ink-button-fill-hover": "Its colour under the pointer",
    "--ink-button-fill-active": "Its colour while it is pressed",
    "--ink-button-text": "The colour of its label and its icon",
  },
  states: [
    { name: "rest", means: "Ready to be pressed" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: save }] },
    { name: "focus", means: "The keyboard is on it", do: [{ press: "Tab" }] },
    { name: "active", means: "It is being pressed", do: [{ hold: save }] },
    {
      name: "quiet-hover",
      means: "The pointer is over a quiet one",
      example: "variants",
      do: [{ hover: keep }],
    },
    {
      name: "quiet-active",
      means: "A quiet one is being pressed",
      example: "variants",
      do: [{ hold: keep }],
    },
    {
      name: "destructive-hover",
      means: "The pointer is over one that deletes",
      example: "variants",
      do: [{ hover: remove }],
    },
    {
      name: "destructive-active",
      means: "One that deletes is being pressed",
      example: "variants",
      do: [{ hold: remove }],
    },
    { name: "disabled", means: "It cannot be pressed now", example: "disabled" },
    { name: "loading", means: "What it started is still going on", example: "loading" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the button", then: { focus: save } },
    { keys: "Enter", from: save, does: "Presses it", then: { focus: save, event: "click" } },
    { keys: "Space", from: save, does: "Presses it", then: { focus: save, event: "click" } },
    {
      keys: "Tab",
      example: "loading",
      does: "Moves to a button that is loading too, where Enter and Space then do nothing",
      then: { focus: save },
    },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  pointer: [{ click: save, does: "Presses it", then: { event: "click" } }],
  accessibility: [
    "The label says what happens, and makes sense when it is read out alone.",
    "A finger can hit it within 44px, whatever its height. Keep other controls out of that area: 12px between two rows of buttons is enough.",
    "While it is loading it keeps the focus, and a screen reader says the loading label. When that is over, say what came of it.",
    "A disabled button does not say why. Where people may wonder, leave it enabled and say what is missing once it is pressed.",
  ],
  recommended: [
    "Primary for the one main action of a page, a form or a dialog, and quiet for the others.",
    "Destructive for what deletes or cannot be undone, where a person confirms it.",
    "Comfortable in a form and on a phone, compact in a dense table or a toolbar.",
    "Loading for anything that takes longer than a moment, so that nobody presses it twice.",
  ],
  mistakes: [
    "Two main actions side by side: nobody can tell which one matters.",
    "A button that goes to another page. Use a link, which can be opened in a new tab.",
    "Disabled while a form is being sent. The keyboard loses its place, and nobody hears why. Use loading.",
    "data-loading in HTML without the script components/button. The button can still be pressed.",
    "data-loading-label on a button whose form opens a new tab or downloads a file. This page stays, and the button goes on loading.",
    'A button in an HTML form without type="button". It submits the form.',
  ],
  examples: {
    example: { shows: "The main action of a form", tree: '- button "Save changes"' },
    variants: {
      shows: "The main action, a quiet one and one that deletes",
      tree: `- button "Save changes"
- button "Keep as draft"
- button "Delete page"`,
    },
    sizes: {
      shows: "The three sizes",
      tree: `- button "Compact"
- button "Default"
- button "Comfortable"`,
    },
    disabled: {
      shows: "Each variant when it cannot be pressed",
      tree: `- button "Save changes" [disabled]
- button "Keep as draft" [disabled]
- button "Delete page" [disabled]`,
    },
    loading: {
      shows: "Each variant, in each size, while what it started goes on",
      tree: `- button "Save changes" [disabled]
- button "Keep as draft" [disabled]
- button "Delete page" [disabled]`,
    },
    form: {
      shows: "A form that is sent once, however often its button is pressed",
      tree: `- text: Title
- textbox "Title"
- button "Save changes"`,
    },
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
    "Keep as draft": { ar: "الاحتفاظ كمسودة", ur: "مسودے کے طور پر رکھیں" },
    "Delete page": { ar: "حذف الصفحة", ur: "صفحہ حذف کریں" },
    Compact: { ar: "مضغوط", ur: "مختصر" },
    Default: { ar: "افتراضي", ur: "طے شدہ" },
    Comfortable: { ar: "مريح", ur: "آرام دہ" },
    Title: { ar: "العنوان", ur: "عنوان" },
    Saving: { ar: "جارٍ الحفظ", ur: "محفوظ ہو رہا ہے" },
    Deleting: { ar: "جارٍ الحذف", ur: "حذف ہو رہا ہے" },
  },
} satisfies ComponentRecord;
