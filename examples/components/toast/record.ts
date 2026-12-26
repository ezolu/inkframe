import type { ComponentRecord, Part } from "../../component-record.ts";

const deletePage: Part = { role: "button", name: "Delete page" };
const undo: Part = { role: "button", name: "Undo" };
const dismiss: Part = { role: "button", name: "Dismiss" };

const shown = `
- region "Notifications":
  - paragraph: Page deleted
  - paragraph: It stays in the bin for 30 days.
  - button "Undo"
  - button "Dismiss"`;

export default {
  showcase: "Action feedback",
  category: "Feedback",
  use: "Gives brief news of what a person just did, such as a deleted page, in a corner of the screen.",
  properties: [
    {
      name: "Toaster: label",
      type: "string",
      use: "What a screen reader calls the toasts, such as Notifications. Put the Toaster round the app once",
      html: "aria-label, on a section element with the class ink-toaster at the end of the body. The script components/toast makes one named Notifications if there is none, and moves it into a dialog while one is open",
    },
    {
      name: "Toaster: dismissLabel",
      type: "string",
      default: '"Dismiss"',
      use: "The name of the button that dismisses each toast, in the page's language. It changes with the language in a toast that already shows",
      html: "aria-label, on the dismiss button of each toast",
    },
    {
      name: "useToast()",
      type: "(toast: ToastOptions) => void",
      use: "Shows a toast, from inside the Toaster",
      html: "showToast(element) of components/toast, or a button with data-ink-toast naming the id of a template that holds the toast",
    },
    {
      name: "ToastOptions: status",
      type: '"success" | "information" | "warning" | "error"',
      use: "What happened. It sets the icon, and how soon a screen reader says it. An error stays until it is dismissed",
      html: "data-status, on a div with the class ink-toast, with the status's icon first",
    },
    {
      name: "ToastOptions: title",
      type: "ReactNode",
      use: "What happened, in a few words. A component that translates them follows a change of language",
      html: "a p element with the class ink-toast-title, in a div with the class ink-toast-body",
    },
    {
      name: "ToastOptions: text",
      type: "ReactNode",
      use: "A sentence more, if it is needed",
      html: "a p element with the class ink-toast-text, after the title",
    },
    {
      name: "ToastOptions: action",
      type: "{ label: string; onClick: () => void }",
      use: "What undoes it or puts it right. A toast with one stays until it is dismissed",
      html: "a compact quiet button with the class ink-toast-action, after the body",
    },
    {
      name: "ToastOptions: dismissLabel",
      type: "string",
      default: "the Toaster's",
      use: "The name of the button that dismisses it, in the page's language",
      html: "aria-label, on a compact icon button with the class ink-toast-dismiss, last",
    },
  ],
  events: [
    { when: "Its action is pressed. The toast goes too", html: "click", react: "action.onClick" },
  ],
  states: [
    { name: "rest", means: "Nothing has happened yet, and the toaster is empty" },
    { name: "shown", means: "A toast says what happened, with Undo", do: [{ click: deletePage }] },
    {
      name: "shown-phone",
      means: "On a phone the toast is as wide as the screen",
      size: "phone",
      do: [{ click: deletePage }],
    },
    {
      name: "focus",
      means: "The keyboard is on its action, and the toast waits",
      do: [{ click: deletePage }, { focus: undo }],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      from: deletePage,
      does: "Shows the toast, and leaves the focus where it was",
      then: { focus: deletePage, tree: shown },
    },
    {
      keys: "Escape",
      from: undo,
      after: [{ click: deletePage }],
      does: "Dismisses the toast, and takes the focus back to where it came from",
      then: { tree: `\n- region "Notifications"` },
    },
    {
      keys: "Enter",
      from: dismiss,
      after: [{ click: deletePage }],
      does: "Dismisses the toast",
      then: { tree: `\n- region "Notifications"` },
    },
  ],
  pointer: [
    {
      click: dismiss,
      after: [{ click: deletePage }],
      does: "Dismisses the toast",
      then: { tree: `\n- region "Notifications"` },
    },
  ],
  accessibility: [
    "A screen reader says the toast as it comes, and the focus stays where it was. An error or a warning is said at once, other news when the reader is done.",
    "One with an action, or an error, stays until it is dismissed. Another goes after six seconds, but never while the pointer or the focus is on it.",
    "Tab reaches it at the end of the page, and Escape dismisses it there. Put what it says, or its action, somewhere else too when it matters.",
  ],
  recommended: [
    "News of what a person just did: saved, sent, deleted, with Undo where it can be undone.",
    "A few words, and one action at most.",
    "An alert instead for what is wrong with a part of the page, and a banner for what concerns the whole app.",
  ],
  mistakes: [
    "An error that stops the work, such as a form that could not be sent. Say it in an alert, beside the form.",
    "Several toasts for one action.",
    "A toast that holds a choice someone must make. Use a dialog.",
  ],
  examples: {
    example: {
      shows: "A button that deletes a page, which says so in a toast with Undo",
      tree: `
- button "Delete page"
- region "Notifications"`,
    },
    brief: {
      shows: "A saved change, said in a toast that goes by itself",
      tree: `
- button "Save changes"
- region "Notifications"`,
    },
  },
  text: {
    "Delete page": { ar: "احذف الصفحة", ur: "صفحہ حذف کریں" },
    Notifications: { ar: "الإشعارات", ur: "اطلاعات" },
    "Page deleted": { ar: "حُذفت الصفحة", ur: "صفحہ حذف ہو گیا" },
    "It stays in the bin for 30 days.": {
      ar: "تبقى في سلة المحذوفات 30 يومًا.",
      ur: "یہ 30 دن تک ردی کی ٹوکری میں رہے گا۔",
      long: {
        en: "It stays in the bin for 30 days, and then it is deleted for good.",
        ar: "تبقى في سلة المحذوفات 30 يومًا، ثم تُحذف نهائيًا.",
        ur: "یہ 30 دن تک ردی کی ٹوکری میں رہے گا، پھر ہمیشہ کے لیے حذف ہو جائے گا۔",
      },
    },
    Undo: { ar: "تراجع", ur: "واپس لیں" },
    Dismiss: { ar: "إغلاق", ur: "بند کریں" },
    "Save changes": { ar: "احفظ التغييرات", ur: "تبدیلیاں محفوظ کریں" },
    "Changes saved": { ar: "حُفظت التغييرات", ur: "تبدیلیاں محفوظ ہو گئیں" },
  },
} satisfies ComponentRecord;
