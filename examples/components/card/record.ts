import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Layout",
  use: "A surface that holds what belongs together, such as one thing out of several.",
  properties: [
    {
      name: "aria-current",
      type: 'AriaAttributes["aria-current"]',
      use: "Mark the current card in a set. Give it a visible word such as Current too",
      html: 'aria-current="true" on one card',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<div />",
      use: "Another element to be, such as <li />, <section /> or <article />",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the card's",
      html: "class, after ink-card",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "A fine line round it, and no shadow: it lies on the page" },
    {
      name: "current",
      example: "current",
      means: "A line at the start edge marks the current item, even in forced colours",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over the card, to the first control in it",
      then: { focus: { role: "button", name: "Save my place" } },
    },
  ],
  accessibility: [
    "Give each card a heading and make cards of one kind items of a list. Mark only one as current and say it in words so that colour is never the only cue.",
    "Its line is too faint to show that something can be clicked. Put a link or a button in the card.",
  ],
  recommended: [
    "With a stack in it, which puts space between its parts. The card has only the space at its edges, which is less when its place is under 320px wide.",
    "In a grid, where the cards of one line are as tall as each other.",
  ],
  mistakes: [
    "A card in a card. A divider or space is enough there.",
    "A shadow. Only what floats over the page has one, such as a menu.",
    "Everything on the page in a card. Then nothing stands out.",
  ],
  examples: {
    example: {
      shows: "One event, with what can be done about it",
      tree: `
- heading "Seed swap" [level=2]
- paragraph: Bring the seeds you have left over, and take home something new.
- button "Save my place"`,
    },
    current: {
      shows: "The current season in a list of cards",
      tree: `
- list:
  - listitem:
    - heading "Spring" [level=2]
    - button "View spring"
  - listitem:
    - heading "Summer" [level=2]
    - text: Current`,
    },
  },
  text: {
    Spring: { ar: "الربيع", ur: "بہار" },
    "View spring": { ar: "عرض الربيع", ur: "بہار دیکھیں" },
    Summer: {
      ar: "الصيف",
      ur: "گرمی",
      long: {
        en: "Summer in the community garden",
        ar: "الصيف في الحديقة المجتمعية",
        ur: "مشترکہ باغ میں گرمی کا موسم",
      },
    },
    Current: { ar: "الحالي", ur: "موجودہ" },
    "Seed swap": {
      ar: "تبادل البذور",
      ur: "بیجوں کا تبادلہ",
      long: {
        en: "Seed swap and spring lunch in the old greenhouse",
        ar: "تبادل البذور وغداء الربيع في البيت الزجاجي القديم",
        ur: "پرانے گرین ہاؤس میں بیجوں کا تبادلہ اور بہار کا دوپہر کا کھانا",
      },
    },
    "Bring the seeds you have left over, and take home something new.": {
      ar: "أحضر ما تبقى لديك من بذور، وخذ معك شيئًا جديدًا.",
      ur: "اپنے بچے ہوئے بیج لائیں، اور کچھ نیا گھر لے جائیں۔",
      long: {
        en: "Bring the seeds you have left over, in an envelope with their name and the year, and take home something new. There are spare envelopes on the table by the door.",
        ar: "أحضر ما تبقى لديك من بذور في ظرف عليه اسمها وسنتها، وخذ معك شيئًا جديدًا. توجد ظروف إضافية على الطاولة قرب الباب.",
        ur: "اپنے بچے ہوئے بیج ایک لفافے میں لائیں جس پر ان کا نام اور سال لکھا ہو، اور کچھ نیا گھر لے جائیں۔ دروازے کے پاس میز پر اضافی لفافے رکھے ہیں۔",
      },
    },
    "Save my place": { ar: "احجز مكاني", ur: "میری جگہ محفوظ کریں" },
  },
} satisfies ComponentRecord;
