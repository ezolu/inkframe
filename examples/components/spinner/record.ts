import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Feedback",
  use: "Says that something is on its way when its shape is not known, as a loading button does.",
  properties: [
    {
      name: "label",
      type: "string",
      use: "What is loading, which a screen reader says and the screen does not show",
      html: "the text of ink-spinner-label, inside it",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the spinner's",
      html: "class, after ink-spinner",
    },
  ],
  events: [],
  states: [
    {
      name: "rest",
      means: "A ring with a gap, which turns unless a person has asked for less motion",
    },
  ],
  keyboard: [{ keys: "Tab", does: "Passes over it", then: { focus: "nothing" } }],
  accessibility: [
    'It is a status: a screen reader says its label when it appears, without moving the focus. Its role="status" must be on the page before the label changes.',
    "It turns only for who has not asked for less motion: still, the gap in its ring says the same.",
  ],
  recommended: [
    "A part of a page whose shape is not known while it loads, such as the result of a search.",
  ],
  mistakes: [
    "A spinner in a button. Give the button loading, which draws the same ring.",
    "A spinner that stays when loading has failed. Show an error state.",
  ],
  examples: {
    example: { shows: "The members, on their way", tree: "- status: Loading members" },
  },
  text: {
    "Loading members": {
      ar: "جارٍ تحميل الأعضاء",
      ur: "اراکین لوڈ ہو رہے ہیں",
      long: {
        en: "Loading the members of the garden",
        ar: "جارٍ تحميل أعضاء الحديقة",
        ur: "باغ کے اراکین لوڈ ہو رہے ہیں",
      },
    },
  },
} satisfies ComponentRecord;
