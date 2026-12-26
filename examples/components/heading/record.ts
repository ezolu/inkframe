import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Content",
  use: "Names a page, or a part of one, so that people find their way by eye and by screen reader.",
  properties: [
    {
      name: "level",
      type: "1 | 2 | 3 | 4 | 5 | 6",
      use: "Its place in the outline of the page: 1 for the page itself, 2 for a section of it",
      html: "the element: h1 to h6",
    },
    {
      name: "size",
      type: '"page" | "section" | "part"',
      default: '"page" for level 1, "section" for 2, and "part" for the others',
      use: "28px, 20px or 16px, when it should not look as large as its level",
      html: 'data-size="part"',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the heading's",
      html: "class, after ink-heading",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "The name of a page" },
    { name: "levels", example: "levels", means: "A page, a section of it, and a part of that" },
    { name: "size", example: "size", means: "It looks smaller than its level would" },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes it by. A screen reader has keys of its own that go from heading to heading",
      then: { tree: '- heading "Orders" [level=1]' },
    },
  ],
  accessibility: [
    "Choose the level for the outline, and the size for the look. No level is skipped on the way down.",
    "A page has one heading of level 1, and it says what the page is for.",
    'A title that a person wrote may be in another language than the page: give it dir="auto".',
  ],
  recommended: [
    "At the top of every page, and of each part that people look for.",
    "Short: two or three words that differ from the next heading's first ones.",
  ],
  mistakes: [
    "A heading chosen because it looks right. The size does that at any level.",
    "Bold text in the place of a heading. A screen reader cannot find it.",
  ],
  examples: {
    example: { shows: "The heading of a page", tree: '- heading "Orders" [level=1]' },
    levels: {
      shows: "Three levels, each in its own size",
      tree: `
- heading "Orders" [level=1]
- heading "Waiting to be sent" [level=2]
- heading "Parcels for tomorrow" [level=3]`,
    },
    size: {
      shows: "A section's heading in a small card",
      tree: '- heading "Parcels for tomorrow" [level=2]',
    },
  },
  text: {
    Orders: {
      ar: "الطلبات",
      ur: "آرڈرز",
      long: {
        en: "Orders from every shop and market stall this year",
        ar: "الطلبات من كل المتاجر وأكشاك السوق هذا العام",
        ur: "اس سال تمام دکانوں اور بازار کے اسٹالوں کے آرڈرز",
      },
    },
    "Waiting to be sent": {
      ar: "في انتظار الإرسال",
      ur: "بھیجے جانے کے منتظر",
      long: {
        en: "Waiting to be sent once the last of the seeds arrive",
        ar: "في انتظار الإرسال بعد وصول آخر البذور",
        ur: "آخری بیجوں کے پہنچنے کے بعد بھیجے جانے کے منتظر",
      },
    },
    "Parcels for tomorrow": {
      ar: "طرود الغد",
      ur: "کل کے پارسل",
      long: {
        en: "Parcels for tomorrow that still need a label and a delivery note",
        ar: "طرود الغد التي ما زالت تحتاج إلى ملصق وإشعار تسليم",
        ur: "کل کے وہ پارسل جن پر ابھی لیبل اور ترسیل کا نوٹ لگنا باقی ہے",
      },
    },
  },
} satisfies ComponentRecord;
