import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Data",
  use: "A label that a record carries, such as a topic or a group, which says nothing of its state.",
  properties: [
    {
      name: "render",
      type: "ReactElement",
      default: "<span />",
      use: "Another element to be",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the chip's",
      html: "class, after ink-chip",
    },
  ],
  events: [],
  states: [{ name: "rest", means: "A fine line round it, in the colours of the text" }],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over them: a chip is not a control",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "Several chips go in a ChipList, a list a screen reader counts. Name it, as Interests here.",
  ],
  recommended: [
    "For what a person gave a record, such as its topics, under its name or in a table's column.",
  ],
  mistakes: [
    "A chip for a state, such as Paid. That is a badge, in a status colour.",
    "A chip to filter a list by. A filter pill does that, and can be pressed.",
  ],
  examples: {
    example: {
      shows: "A member's interests",
      tree: `
- list "Interests":
  - listitem: Gardening
  - listitem: Seed swaps
  - listitem: Composting`,
    },
  },
  text: {
    Interests: { ar: "الاهتمامات", ur: "دلچسپیاں" },
    Gardening: {
      ar: "البستنة",
      ur: "باغبانی",
      long: {
        en: "Gardening on balconies and small rooftops",
        ar: "البستنة على الشرفات والأسطح الصغيرة",
        ur: "بالکونیوں اور چھوٹی چھتوں پر باغبانی",
      },
    },
    "Seed swaps": { ar: "تبادل البذور", ur: "بیجوں کا تبادلہ" },
    Composting: { ar: "صنع السماد", ur: "کھاد بنانا" },
  },
} satisfies ComponentRecord;
