import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Layout",
  use: "Keeps what a page holds to a width that is easy to read, at the middle of its place.",
  properties: [
    {
      name: "size",
      type: '"narrow" | "default" | "wide"',
      default: '"default"',
      use: "The most it can be: 480px for one form, 768px for text and settings, 1152px for a grid or a table",
      html: 'data-size="wide"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<div />",
      use: "Another element to be, such as <main />",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the container's",
      html: "class, after ink-container",
    },
  ],
  events: [],
  states: [
    { name: "default", means: "Up to 768px wide, with the space at both its edges" },
    { name: "narrow", example: "narrow", means: "Up to 480px wide" },
    { name: "wide", example: "wide", means: "Up to 1152px wide" },
  ],
  keyboard: [
    {
      keys: "Tab",
      example: "narrow",
      does: "Passes over the container, to the first control in it",
      then: { focus: { role: "textbox", name: "Full name" } },
    },
  ],
  accessibility: [
    "The one that holds what a page is about is its main element, and a page has one of those.",
  ],
  recommended: [
    "Once around the content of a page. The space at its edges is 16px in a place of up to 640px, and 32px in a wider one.",
    "A stack in it, for the space between the parts of the page.",
  ],
  mistakes: [
    "A container in a container. The space at the edges is there twice.",
    "The wide one for text alone. A line that long is hard to follow back.",
  ],
  examples: {
    example: {
      shows: "The main part of a page",
      tree: `
- main:
  - paragraph: The gate opens at nine, and the last one out locks it.`,
    },
    narrow: {
      shows: "A page that is one form",
      tree: `
- main:
  - text: Full name
  - textbox "Full name"
  - button "Continue"`,
    },
    wide: {
      shows: "A page with room for a grid or a table",
      tree: `
- main:
  - paragraph: The gate opens at nine, and the last one out locks it.`,
    },
  },
  text: {
    "The gate opens at nine, and the last one out locks it.": {
      ar: "تفتح البوابة في التاسعة، ويقفلها آخر من يخرج.",
      ur: "گیٹ نو بجے کھلتا ہے، اور آخر میں جانے والا اسے بند کرتا ہے۔",
      long: {
        en: "The gate opens at nine, and the last one out locks it. The key goes back in the box on the wall of the shed, and the box is closed so that the rain stays out of it.",
        ar: "تفتح البوابة في التاسعة، ويقفلها آخر من يخرج. يعاد المفتاح إلى الصندوق المعلق على جدار السقيفة، ويغلق الصندوق كي لا يدخله المطر.",
        ur: "گیٹ نو بجے کھلتا ہے، اور آخر میں جانے والا اسے بند کرتا ہے۔ چابی شیڈ کی دیوار پر لگے ڈبے میں واپس رکھی جاتی ہے، اور ڈبہ بند کیا جاتا ہے تاکہ بارش اس میں نہ جائے۔",
      },
    },
    "Full name": { ar: "الاسم الكامل", ur: "پورا نام" },
    Continue: { ar: "متابعة", ur: "جاری رکھیں" },
  },
} satisfies ComponentRecord;
