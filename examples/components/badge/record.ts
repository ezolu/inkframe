import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Data",
  featured: 5,
  use: "A word or two on the state of a record, such as whether it is paid, in one of the shared status meanings.",
  properties: [
    {
      name: "status",
      type: '"neutral" | "success" | "warning" | "error" | "information"',
      default: '"neutral"',
      use: "Which shared meaning its colour has: done, needs care soon, gone wrong, or for your information",
      html: 'data-status="success", and none for neutral',
    },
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
      use: "Classes of the app's own, which win over the badge's",
      html: "class, after ink-badge",
    },
  ],
  events: [],
  variables: {
    "--ink-badge-fill": "Its colour",
    "--ink-badge-text": "The colour of its text and its icon",
  },
  states: [
    {
      name: "rest",
      means:
        "Neutral, success, warning, error and information, each with its own colour and its own word",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over it: a badge is not a control",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "Its text says what its colour does. Never a badge with a colour alone, or with an icon alone.",
    "Say the state in words a person would use, such as Overdue, and not a code.",
    "A badge that changes while a person is on the page says nothing by itself. Tell them through an announcement.",
  ],
  recommended: [
    "In a table's column or at the end of a list's row, for the state of each record.",
    "The same status for the same meaning everywhere in an app: warning is always something to see to soon.",
  ],
  mistakes: [
    "A badge as a button or a link. It does not look as if it can be pressed.",
    "Error for something that is only new or unread. Information says that.",
    "A badge for a topic or a label a person chose. That is a chip.",
  ],
  examples: {
    example: {
      shows: "Every status, each with its word",
      tree: `
- text: Draft Paid Due soon Overdue New`,
    },
  },
  text: {
    Draft: { ar: "مسودة", ur: "مسودہ" },
    Paid: {
      ar: "مدفوع",
      ur: "ادا شدہ",
      long: {
        en: "Paid in full by bank transfer",
        ar: "مدفوع بالكامل بتحويل مصرفي",
        ur: "بینک ٹرانسفر سے پوری ادائیگی ہو گئی",
      },
    },
    "Due soon": { ar: "يستحق قريبًا", ur: "جلد واجب الادا" },
    Overdue: { ar: "متأخر", ur: "تاخیر شدہ" },
    New: { ar: "جديد", ur: "نیا" },
  },
} satisfies ComponentRecord;
