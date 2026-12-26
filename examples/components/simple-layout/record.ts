import type { ComponentRecord, Part } from "../../component-record.ts";

const skip: Part = { role: "link", name: "Skip to content" };
const ask: Part = { role: "button", name: "Ask for a bed" };

export default {
  category: "Layout",
  use: "Arranges a page of an app with few sections: the navigation at the top, and the content under it.",
  properties: [
    {
      name: "navigation",
      type: "ReactNode",
      use: "What is at the top: a TopNavigation",
      html: "The header with ink-top-navigation, after the link past it",
    },
    {
      name: "content",
      type: '"centred" | "full"',
      default: '"centred"',
      use: "Centred content is up to 1152px wide, at the middle of the page. Full content goes from edge to edge, for a wide table or a board. The navigation lines up with either",
      html: 'data-content="full"',
    },
    {
      name: "skipLabel",
      type: "string",
      default: '"Skip to content"',
      use: "The words of the link past the navigation, in the page's language",
      html: "An ink-simple-layout-skip, before the navigation, with the id of the content",
    },
    {
      name: "contentId",
      type: "string",
      default: '"content"',
      use: "The id of the content, which that link leads to",
      html: "id, on the main element",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "The page's main part",
      html: 'What is in the main element, which has ink-simple-layout-content, an id and tabindex="-1"',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the layout's",
      html: "class, after ink-simple-layout",
    },
  ],
  events: [],
  variables: {
    "--ink-top-navigation-width":
      "How wide what is in the navigation gets. The layout sets it, so that the two line up",
  },
  states: [
    { name: "centred", means: "Content up to 1152px wide, at the middle of the page" },
    { name: "full", example: "full", means: "Content from edge to edge" },
    {
      name: "skip",
      kind: "focus",
      means: "The keyboard is on the link past the navigation, which is seen only then",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the link past the navigation", then: { focus: skip } },
    {
      keys: "Tab",
      after: [{ press: "Tab" }, { press: "Enter" }],
      does: "Moves on from where that link leads, to the first control of the content",
      then: { focus: ask },
    },
  ],
  accessibility: [
    "The content is the page's main part, so a page in this layout has no other main element.",
    "The link past the navigation is the first thing the keyboard comes to. Leave it there.",
    "Each page has a heading of the first level in its content, which says what the page is.",
  ],
  recommended: [
    "An app with up to about six sections. One with more, or with sections in sections, needs a column for them.",
    "Centred for text, forms and cards, and full for what uses all the width there is.",
    "A narrow container in it, for a page that is one form.",
  ],
  mistakes: [
    "A container of the same width in the centred layout. The space at the edges is there twice.",
    "Full for running text. A line that long is hard to follow back.",
    "A layout in a layout.",
  ],
  examples: {
    example: {
      shows: "A page with centred content",
      fillsScreen: true,
      tree: `
- link "Skip to content":
  - /url: "#content"
- banner:
  - link "Tansy Lane":
    - /url: "#start"
  - navigation "Main":
    - list:
      - listitem:
        - link "Beds":
          - /url: "#beds"
      - listitem:
        - link "Seeds":
          - /url: "#seeds"
      - listitem:
        - link "Members":
          - /url: "#members"
  - button "Your account"
- main:
  - heading "Beds" [level=1]
  - paragraph: Bed 12 is free from May.
  - button "Ask for a bed"`,
    },
    full: {
      shows: "A page whose content has all the width",
      fillsScreen: true,
      tree: `
- link "Skip to content":
  - /url: "#content"
- banner:
  - link "Tansy Lane":
    - /url: "#start"
  - navigation "Main":
    - list:
      - listitem:
        - link "Beds":
          - /url: "#beds"
      - listitem:
        - link "Seeds":
          - /url: "#seeds"
      - listitem:
        - link "Members":
          - /url: "#members"
  - button "Your account"
- main:
  - heading "Beds" [level=1]
  - paragraph: Bed 4 needs water.
  - paragraph: Bed 7 is ready to pick.
  - paragraph: Bed 12 is free from May.`,
    },
  },
  text: {
    "Skip to content": { ar: "الانتقال إلى المحتوى", ur: "مواد پر جائیں" },
    "Tansy Lane": {
      ar: "تانسي لين",
      ur: "ٹینزی لین",
      long: {
        en: "Tansy Lane Community Garden and Seed Library",
        ar: "حديقة تانسي لين المجتمعية ومكتبة البذور",
        ur: "ٹینزی لین کمیونٹی گارڈن اور بیجوں کی لائبریری",
      },
    },
    Main: { ar: "الرئيسي", ur: "مرکزی" },
    "Your account": { ar: "حسابك", ur: "آپ کا اکاؤنٹ" },
    Beds: { ar: "الأحواض", ur: "کیاریاں" },
    Seeds: {
      ar: "البذور",
      ur: "بیج",
      long: {
        en: "Seeds, bulbs and young plants",
        ar: "البذور والأبصال والشتلات",
        ur: "بیج، گانٹھیں اور چھوٹے پودے",
      },
    },
    Members: { ar: "الأعضاء", ur: "اراکین" },
    "Ask for a bed": { ar: "طلب حوض", ur: "کیاری کی درخواست کریں" },
    "Bed 4 needs water.": { ar: "الحوض 4 يحتاج إلى ماء.", ur: "کیاری 4 کو پانی چاہیے۔" },
    "Bed 7 is ready to pick.": { ar: "الحوض 7 جاهز للقطف.", ur: "کیاری 7 چننے کے لیے تیار ہے۔" },
    "Bed 12 is free from May.": {
      ar: "الحوض 12 متاح من مايو.",
      ur: "کیاری 12 مئی سے خالی ہے۔",
    },
  },
} satisfies ComponentRecord;
