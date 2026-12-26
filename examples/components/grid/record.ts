import type { ComponentRecord, Part } from "../../component-record.ts";

const first: Part = { role: "textbox", name: "First name" };
const last: Part = { role: "textbox", name: "Last name" };

export default {
  category: "Layout",
  use: "Lines up parts of one kind in as many columns as its place has room for.",
  properties: [
    {
      name: "size",
      type: '"narrow" | "default" | "wide"',
      default: '"default"',
      use: "The least a column can be: 160px for short facts, 240px for cards, 320px for fields and long text",
      html: 'data-size="wide"',
    },
    {
      name: "gap",
      type: "1 | 2 | 3 | 4 | 6 | 8 | 12",
      default: "4",
      use: "The space between the parts, in steps of 4px: 4 is 16px",
      html: 'data-gap="6"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<div />",
      use: "Another element to be, such as <ul />",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the grid's",
      html: "class, after ink-grid",
    },
  ],
  events: [],
  states: [
    { name: "default", means: "Columns of 240px or more, which share the whole width" },
    { name: "wide", example: "wide", means: "Columns of 320px or more" },
    {
      name: "one-column",
      example: "wide",
      size: "phone",
      means: "Its place has room for one column alone",
      do: [{ focus: first }],
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      example: "wide",
      does: "Passes over the grid, to the first control in it",
      then: { focus: first },
    },
    {
      keys: "Tab",
      example: "wide",
      from: first,
      does: "Goes along a line, and then to the next one",
      then: { focus: last },
    },
  ],
  accessibility: [
    'Parts of one kind are a list: put the class on the ul, with role="list", since Safari stops saying that a list without bullets is one.',
    "It is for looks alone. It is not a table, and the arrow keys do not move in it.",
  ],
  recommended: [
    "Cards, short facts, and pairs of fields in a form.",
    "It looks at the room it has and not at the screen, so it also works in a narrow column of a wide page.",
  ],
  mistakes: [
    "Rows of data to compare. That is a table.",
    "A grid for two parts of different kinds. A split panel keeps those side by side.",
    "Parts moved with the order property. What Tab reaches next is then not what is seen next.",
  ],
  examples: {
    example: {
      shows: "A list of cards",
      tree: `
- list:
  - listitem:
    - paragraph:
      - strong: Tomatoes
    - paragraph: Ready to pick
  - listitem:
    - paragraph:
      - strong: Beans
    - paragraph: Growing
  - listitem:
    - paragraph:
      - strong: Carrots
    - paragraph: Growing
  - listitem:
    - paragraph:
      - strong: Lettuce
    - paragraph: Ready to pick
  - listitem:
    - paragraph:
      - strong: Courgettes
    - paragraph: Growing`,
    },
    wide: {
      shows: "Fields, two on a line where there is room",
      tree: `
- text: First name
- textbox "First name"
- text: Last name
- textbox "Last name"
- text: Email address
- textbox "Email address"
- text: Phone number
- textbox "Phone number"`,
    },
  },
  text: {
    Tomatoes: {
      ar: "طماطم",
      ur: "ٹماٹر",
      long: {
        en: "Tomatoes from last year's seed, along the south wall",
        ar: "طماطم من بذور العام الماضي، على طول الجدار الجنوبي",
        ur: "پچھلے سال کے بیجوں والے ٹماٹر، جنوبی دیوار کے ساتھ",
      },
    },
    Beans: { ar: "فاصوليا", ur: "پھلیاں" },
    Carrots: { ar: "جزر", ur: "گاجر" },
    Lettuce: { ar: "خس", ur: "سلاد پتہ" },
    Courgettes: { ar: "كوسا", ur: "توری" },
    "Ready to pick": {
      ar: "جاهز للقطف",
      ur: "توڑنے کے لیے تیار",
      long: {
        en: "Ready to pick, so help yourself before the weekend",
        ar: "جاهز للقطف، فخذ حاجتك قبل عطلة نهاية الأسبوع",
        ur: "توڑنے کے لیے تیار، ہفتے کے آخر سے پہلے لے جائیں",
      },
    },
    Growing: { ar: "ينمو", ur: "بڑھ رہا ہے" },
    "First name": {
      ar: "الاسم الأول",
      ur: "پہلا نام",
      long: {
        en: "First name, as your friends call you",
        ar: "الاسم الأول كما يناديك أصدقاؤك",
        ur: "پہلا نام، جس سے آپ کے دوست آپ کو بلاتے ہیں",
      },
    },
    "Last name": { ar: "اسم العائلة", ur: "خاندانی نام" },
    "Email address": { ar: "البريد الإلكتروني", ur: "ای میل پتہ" },
    "Phone number": { ar: "رقم الهاتف", ur: "فون نمبر" },
  },
} satisfies ComponentRecord;
