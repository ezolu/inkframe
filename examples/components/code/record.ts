import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Content",
  use: "Sets a name, a value or a command apart in a sentence, as it has to be typed.",
  properties: [
    {
      name: "children",
      type: "ReactNode",
      use: "The code",
      html: "the content of a code element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the code's",
      html: "class, after ink-code",
    },
  ],
  events: [],
  states: [{ name: "rest", means: "A value in a sentence, a little smaller than its words" }],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes it by. It can be selected and copied like any text",
      then: { tree: "- code: orders:read" },
    },
  ],
  accessibility: [
    "It runs from left to right in every language, so an Arabic or Urdu page needs nothing more.",
    "A screen reader may read it as any other word, so the sentence says what it is: a key, a file, a command.",
  ],
  recommended: ["For what a person types, or sees written the same way somewhere else."],
  mistakes: [
    "For emphasis, or for the name of a button. That is bold text.",
    "For several lines, or a long command. In a sentence those cannot be read or copied well.",
  ],
  examples: {
    example: {
      shows: "A value that has to be written exactly so",
      tree: `
- paragraph:
  - text: To read orders, the key needs
  - code: orders:read`,
    },
  },
  text: {
    "To read orders, the key needs": {
      ar: "لقراءة الطلبات، يحتاج المفتاح إلى",
      ur: "آرڈرز پڑھنے کے لیے کلید کو درکار ہے",
      long: {
        en: "To read orders that were sent in the last thirty days, and nothing else, the key needs",
        ar: "لقراءة الطلبات التي أُرسلت في آخر ثلاثين يومًا ولا شيء غيرها، يحتاج المفتاح إلى",
        ur: "صرف پچھلے تیس دنوں میں بھیجے گئے آرڈرز پڑھنے کے لیے، اور کچھ نہیں، کلید کو درکار ہے",
      },
    },
    "orders:read": {
      ar: "orders:read",
      ur: "orders:read",
      long: {
        en: "orders:read:sent-in-the-last-thirty-days",
        ar: "orders:read:sent-in-the-last-thirty-days",
        ur: "orders:read:sent-in-the-last-thirty-days",
      },
    },
  },
} satisfies ComponentRecord;
