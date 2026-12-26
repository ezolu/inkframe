import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Feedback",
  use: "Holds the place of what is loading, in its shape, so that the page does not jump when it comes.",
  properties: [
    {
      name: "shape",
      type: '"text" | "circle" | "block"',
      default: '"text"',
      use: "A line of text, a round picture, or a block such as a card",
      html: "data-shape",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, such as a width, which win over the skeleton's",
      html: "class, after ink-skeleton",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "Grey shapes, which pulse unless a person has asked for less motion" },
  ],
  keyboard: [
    { keys: "Tab", does: "Passes over it: there is nothing yet", then: { focus: "nothing" } },
  ],
  accessibility: [
    'Nothing reads a skeleton out. Put aria-busy="true" on what holds it, and name that, as Members here, or show a spinner with a label.',
    "It pulses only for who has not asked for less motion.",
  ],
  recommended: ["The first load of a list or a card, whose shape is known."],
  mistakes: [
    "A skeleton for a wait of a moment. It flashes: show nothing for the first few hundred milliseconds.",
    "A skeleton that stays when loading has failed. Show an error state with a way to try again.",
  ],
  examples: {
    example: { shows: "A member's card, loading", tree: `- group "Members"` },
  },
  text: {
    Members: {
      ar: "الأعضاء",
      ur: "اراکین",
      long: { en: "Members of the garden", ar: "أعضاء الحديقة", ur: "باغ کے اراکین" },
    },
  },
} satisfies ComponentRecord;
