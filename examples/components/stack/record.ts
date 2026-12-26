import type { ComponentRecord, Part } from "../../component-record.ts";

const name: Part = { role: "textbox", name: "Full name" };
const join: Part = { role: "button", name: "Join the rota" };

export default {
  category: "Layout",
  use: "Puts parts under each other, or in a row, with the same space between them.",
  properties: [
    {
      name: "direction",
      type: '"column" | "row"',
      default: '"column"',
      use: "Under each other, or side by side. A row that is too short goes on under itself",
      html: 'data-direction="row"',
    },
    {
      name: "gap",
      type: "1 | 2 | 3 | 4 | 6 | 8 | 12",
      default: "4",
      use: "The space between them, in steps of 4px: 4 is 16px",
      html: 'data-gap="6"',
    },
    {
      name: "align",
      type: '"start" | "center" | "end" | "stretch"',
      default: '"stretch", and "center" in a row',
      use: "Where the parts are across the stack: along the line in a column, up or down in a row",
      html: 'data-align="start"',
    },
    {
      name: "justify",
      type: '"start" | "center" | "end" | "between"',
      default: '"start"',
      use: "Where the room that is left over goes. Between puts the first and the last part at the ends",
      html: 'data-justify="between"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<div />",
      use: "Another element to be, such as <form /> or <ul />",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the stack's",
      html: "class, after ink-stack",
    },
  ],
  events: [],
  states: [
    { name: "column", means: "The parts are under each other, and as wide as the stack" },
    {
      name: "row",
      example: "row",
      means: "The parts are side by side, as far as there is room",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over the stack, to the first control in it",
      then: { focus: name },
    },
    { keys: "Tab", from: name, does: "Goes on in the order they are seen", then: { focus: join } },
  ],
  accessibility: [
    "Parts are read out in the order they are written, which is the order they are seen in.",
    'A list stays one: put the class on the ul, with role="list", since Safari stops saying that a list without bullets is one.',
    "In a row of controls that can go on under itself, a gap of 2 or more keeps what a finger can hit apart.",
  ],
  recommended: [
    "For the space between any parts of a page, in place of margins. A part's own margin above and below is taken away.",
    'One stack in another: gap="1" between a title and its text, and gap="6" between such pairs.',
    'align="start" for a button that should not be as wide as the stack.',
  ],
  mistakes: [
    "The order property, or a reversed direction, to move a part. What Tab reaches next is then not what is seen next.",
    "Several rows of the same things. A grid lines them up.",
  ],
  examples: {
    example: {
      shows: "A short form",
      tree: `
- paragraph: Three of us water the beds each evening in summer.
- text: Full name
- textbox "Full name"
- button "Join the rota"`,
    },
    row: {
      shows: "A heading, with what can be done about it at the other end",
      tree: `
- heading "Your beds" [level=2]
- button "Add a bed"`,
    },
  },
  text: {
    "Three of us water the beds each evening in summer.": {
      ar: "يسقي ثلاثة منا الأحواض كل مساء في الصيف.",
      ur: "گرمیوں میں ہم میں سے تین لوگ ہر شام کیاریوں کو پانی دیتے ہیں۔",
      long: {
        en: "Three of us water the beds each evening in summer, and one of us checks the water butt and locks the gate on the way out.",
        ar: "يسقي ثلاثة منا الأحواض كل مساء في الصيف، ويتفقد أحدنا برميل الماء ويقفل البوابة عند الخروج.",
        ur: "گرمیوں میں ہم میں سے تین لوگ ہر شام کیاریوں کو پانی دیتے ہیں، اور ایک شخص پانی کی ٹنکی دیکھتا ہے اور جاتے ہوئے گیٹ بند کرتا ہے۔",
      },
    },
    "Full name": { ar: "الاسم الكامل", ur: "پورا نام" },
    "Join the rota": { ar: "انضم إلى جدول السقاية", ur: "باری میں شامل ہوں" },
    "Your beds": {
      ar: "أحواضك",
      ur: "آپ کی کیاریاں",
      long: {
        en: "The beds that you look after this year",
        ar: "الأحواض التي تعتني بها هذا العام",
        ur: "وہ کیاریاں جن کی آپ اس سال دیکھ بھال کرتے ہیں",
      },
    },
    "Add a bed": {
      ar: "أضف حوضًا",
      ur: "کیاری شامل کریں",
      long: {
        en: "Add a bed that nobody looks after yet",
        ar: "أضف حوضًا لا يعتني به أحد بعد",
        ur: "ایسی کیاری شامل کریں جس کی ابھی کوئی دیکھ بھال نہیں کرتا",
      },
    },
  },
} satisfies ComponentRecord;
