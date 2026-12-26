import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Feedback",
  use: "Takes the place of a list that could not be loaded, says what happened, and offers to try again.",
  properties: [
    {
      name: "title",
      type: "ReactNode",
      use: "What could not be done",
      html: "an h2 with class ink-heading",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "Why, if it is known, and whether anything was changed",
      html: "a p with class ink-text",
    },
    {
      name: "action",
      type: "ReactNode",
      use: "Most often Try again. The product supplies it, and what it does",
      html: "inside ink-error-state-actions",
    },
    {
      name: "level",
      type: "2 | 3 | 4",
      default: "2",
      use: "Its heading's level",
      html: "h2, h3 or h4",
    },
  ],
  events: [],
  states: [{ name: "rest", means: "In the colours of an error, with a way to try again" }],
  keyboard: [
    {
      keys: "Tab",
      does: "Moves to its action",
      then: { focus: { role: "button", name: "Try again" } },
    },
  ],
  accessibility: [
    'It is an alert: a screen reader says it at once when it appears, without moving the focus. Its role="alert" must be on the page as it appears, not added later.',
    "The colour is not all that says it is an error: its icon and its words say so too.",
  ],
  recommended: ["Where a list would be, when its server did not answer, with Try again."],
  mistakes: [
    "An error state for no results. Nothing went wrong: show an empty state.",
    "An error with no way on. Offer to try again, or say where to go.",
  ],
  examples: {
    example: {
      shows: "Members that could not be loaded",
      tree: `
- alert:
  - heading "Members could not be loaded" [level=2]
  - paragraph: The server did not answer. Nothing was changed.
  - button "Try again"`,
    },
  },
  text: {
    "Members could not be loaded": {
      ar: "تعذّر تحميل الأعضاء",
      ur: "اراکین لوڈ نہیں ہو سکے",
      long: {
        en: "The members of the garden could not be loaded just now",
        ar: "تعذّر تحميل أعضاء الحديقة الآن",
        ur: "باغ کے اراکین ابھی لوڈ نہیں ہو سکے",
      },
    },
    "The server did not answer. Nothing was changed.": {
      ar: "لم يستجب الخادم. لم يتغيّر شيء.",
      ur: "سرور نے جواب نہیں دیا۔ کچھ تبدیل نہیں ہوا۔",
    },
    "Try again": { ar: "حاول مجددًا", ur: "دوبارہ کوشش کریں" },
  },
} satisfies ComponentRecord;
