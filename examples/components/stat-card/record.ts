import type { ComponentRecord } from "../../component-record.ts";

export default {
  showcase: "Dashboard metrics",
  category: "Data",
  use: "One number that matters, with what it is and how it has changed, at the top of a page of records.",
  properties: [
    { name: "label", type: "ReactNode", use: "What the number is", html: "ink-stat-card-label" },
    {
      name: "value",
      type: "ReactNode",
      use: "The number, written as the app writes numbers",
      html: "ink-stat-card-value",
    },
    {
      name: "detail",
      type: "ReactNode",
      use: "How it has changed, or since when, such as a badge and a few words",
      html: "ink-stat-card-detail",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the card's",
      html: "class, after ink-card ink-stat-card",
    },
  ],
  events: [],
  states: [
    {
      name: "rest",
      means:
        "Two cards side by side, or one under the other on a phone, their numbers in figures of one width",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over them: a stat card is not a control",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "What the number is comes before it, so that a screen reader says what it is first.",
    "A change says up or down in words, in its badge. An arrow or a colour alone says nothing to some.",
    "In Arabic and Urdu the number keeps its own order, with its currency where the app writes it.",
  ],
  recommended: [
    "Two to four of them in a grid, above the table of the records they count.",
    "A number written for people: 1,284 and not 1284.00.",
  ],
  mistakes: [
    "A chart in a stat card. That is a page of its own.",
    "A number with no word on what it counts, or since when.",
  ],
  examples: {
    example: {
      shows: "Members and what is unpaid, each with how it has changed",
      tree: `
- paragraph: Members
- paragraph: 1,284
- paragraph: Up 12% Since 1 March 2026
- paragraph: Unpaid
- paragraph: £3,410.50
- paragraph: 9 overdue Since 1 March 2026`,
    },
  },
  text: {
    Members: { ar: "الأعضاء", ur: "اراکین" },
    Unpaid: {
      ar: "غير مدفوع",
      ur: "غیر ادا شدہ",
      long: {
        en: "Unpaid subscriptions and event tickets",
        ar: "الاشتراكات وتذاكر الفعاليات غير المدفوعة",
        ur: "غیر ادا شدہ رکنیتیں اور تقریبات کے ٹکٹ",
      },
    },
    "Up 12%": { ar: "ارتفاع 12%", ur: "12% اضافہ" },
    "9 overdue": { ar: "9 متأخرة", ur: "9 تاخیر شدہ" },
    "Since 1 March 2026": { ar: "منذ 1 مارس 2026", ur: "1 مارچ 2026 سے" },
  },
} satisfies ComponentRecord;
