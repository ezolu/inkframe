import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Layout",
  use: "A fine line between two parts that space alone does not tell apart.",
  properties: [
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      use: "Which way the line runs. A vertical one is as tall as the row it is in",
      html: 'aria-orientation="vertical"',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the divider's",
      html: "class, after ink-divider",
    },
  ],
  events: [],
  states: [
    { name: "horizontal", means: "Between parts that are under each other" },
    { name: "vertical", example: "vertical", means: "Between parts of a row" },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over the line, to the next control",
      then: { focus: { role: "button", name: "Ask for a third" } },
    },
  ],
  accessibility: [
    'It is read out as a separator. A line that only decorates has aria-hidden="true".',
    "It is too faint to say anything alone. What it parts has to make sense without it, by its headings or its space.",
  ],
  recommended: [
    "In a stack, which gives it the same space on both sides.",
    "Between groups of a list or a menu, where each group is of another kind.",
  ],
  mistakes: [
    "A line between every two parts of a page. Space is quieter, and a card says better what belongs together.",
    "A vertical one in a row that may go on under itself. It can end up at the end of a line, with nothing after it.",
  ],
  examples: {
    example: {
      shows: "A line between a text and what can be done next",
      tree: `
- paragraph: You look after two beds this year.
- separator
- button "Ask for a third"`,
    },
    vertical: {
      shows: "A line between two short facts",
      tree: `
- text: Open today
- separator
- text: Water is on`,
    },
  },
  text: {
    "You look after two beds this year.": {
      ar: "تعتني بحوضين هذا العام.",
      ur: "آپ اس سال دو کیاریوں کی دیکھ بھال کرتے ہیں۔",
      long: {
        en: "You look after two beds this year: the long one by the gate, and half of the one behind the shed.",
        ar: "تعتني بحوضين هذا العام: الحوض الطويل قرب البوابة، ونصف الحوض الذي خلف السقيفة.",
        ur: "آپ اس سال دو کیاریوں کی دیکھ بھال کرتے ہیں: گیٹ کے پاس والی لمبی کیاری، اور شیڈ کے پیچھے والی کا آدھا حصہ۔",
      },
    },
    "Ask for a third": { ar: "اطلب حوضًا ثالثًا", ur: "تیسری کے لیے درخواست کریں" },
    "Open today": { ar: "مفتوح اليوم", ur: "آج کھلا ہے" },
    "Water is on": { ar: "الماء متاح", ur: "پانی چل رہا ہے" },
  },
} satisfies ComponentRecord;
