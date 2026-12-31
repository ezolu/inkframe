import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Content",
  use: "Sets a paragraph, or any other words that are no heading, label or control.",
  properties: [
    {
      name: "visuallyHidden",
      type: "boolean",
      default: "false",
      use: "Keep words in the accessibility tree without taking up space. Render a span inside a button",
      html: "data-visually-hidden on ink-text",
    },
    {
      name: "size",
      type: '"small" | "default" | "large"',
      default: '"default"',
      use: "13px, 14px or 16px",
      html: 'data-size="large"',
    },
    {
      name: "tone",
      type: '"default" | "muted"',
      default: '"default"',
      use: "Muted for what matters less than the text around it, such as when something was sent",
      html: 'data-tone="muted"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<p />",
      use: "Another element to put the text in, such as <span /> or <figcaption />",
      html: "the element that has the class",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the text's",
      html: "class, after ink-text",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "Text to be read" },
    { name: "sizes", example: "sizes", means: "Large, default and small" },
    { name: "muted", example: "muted", means: "It matters less than the text around it" },
    {
      name: "left-to-right",
      example: "left-to-right",
      means: "A part that runs from left to right in every language",
    },
    { name: "hidden", example: "hidden", means: "Only a screen reader reads these words" },
  ],
  keyboard: [
    {
      keys: "Tab",
      example: "hidden",
      does: "Reaches the button with the member’s name",
      then: { focus: { role: "button", name: "View Amina Yusuf" } },
    },
    {
      keys: "Tab",
      does: "Passes it by. Only a link or a control in the text is a stop",
      then: {
        tree: `
- paragraph:
  - text: We send every order within
  - strong: two working days`,
      },
    },
  ],
  accessibility: [
    "Use visually hidden text to complete a short visible label. Keep controls and essential instructions visible.",
    'An email address, a phone number or a web address has dir="ltr", in a bdi element. Otherwise its parts change places in an Arabic or Urdu page.',
    'Words that a person wrote may be in any language: give them dir="auto", and lang where you know it.',
    "Text in another language than its page has its own lang, so that it is read out, and set, as that language.",
  ],
  recommended: [
    "Large for pages that are read, such as an article or a first welcome. Default inside an app.",
    "In a column of 60 to 80 letters across. A longer line is hard to follow back.",
  ],
  mistakes: [
    "Muted for something that people must not miss.",
    "A whole paragraph in bold. Then nothing in it stands out.",
  ],
  examples: {
    example: {
      shows: "A paragraph",
      tree: `
- paragraph:
  - text: We send every order within
  - strong: two working days`,
    },
    sizes: {
      shows: "The three sizes",
      tree: `
- paragraph: Your garden box is on its way
- paragraph: It arrives before noon
- paragraph: Keep the seeds dry`,
    },
    muted: { shows: "Something that matters less", tree: "- paragraph: Sent this morning" },
    "left-to-right": {
      shows: "A phone number that stays as it is in a right-to-left page",
      tree: "- paragraph: Call us on +44 20 7946 0018",
    },
    hidden: {
      shows: "Each View button names the member it opens",
      tree: `
- paragraph: Amina Yusuf
- button "View Amina Yusuf"
- paragraph: Tomás Reyes
- button "View Tomás Reyes"`,
    },
  },
  text: {
    "Amina Yusuf": {
      ar: "أمينة يوسف",
      ur: "امینہ یوسف",
      long: {
        en: "Amina Yusuf Abdullahi-Okonkwo",
        ar: "أمينة يوسف عبد الله أوكونكوو",
        ur: "امینہ یوسف عبداللہی اوکونکوو",
      },
    },
    "Tomás Reyes": { ar: "توماس رييس", ur: "ٹوماس ریئس" },
    View: { ar: "عرض", ur: "دیکھیں" },
    "We send every order within": {
      ar: "نرسل كل طلب خلال",
      ur: "ہر آرڈر بھیجنے میں لگتے ہیں",
      long: {
        en: "We pack and send every order, whether it is one packet of seeds or a whole garden, within",
        ar: "نجهز ونرسل كل طلب، سواء كان كيس بذور واحدًا أو حديقة كاملة، خلال",
        ur: "چاہے بیجوں کا ایک پیکٹ ہو یا پورا باغ، ہر آرڈر تیار کرنے اور بھیجنے میں لگتے ہیں",
      },
    },
    "two working days": { ar: "يومَي عمل", ur: "دو کام کے دن" },
    "Your garden box is on its way": {
      ar: "صندوق حديقتك في الطريق",
      ur: "آپ کا باغیچہ باکس راستے میں ہے",
      long: {
        en: "Your garden box is on its way, with the tools you asked for and a spare pair of gloves",
        ar: "صندوق حديقتك في الطريق، ومعه الأدوات التي طلبتها وزوج إضافي من القفازات",
        ur: "آپ کا باغیچہ باکس راستے میں ہے، آپ کے مانگے ہوئے اوزاروں اور دستانوں کے ایک اضافی جوڑے کے ساتھ",
      },
    },
    "It arrives before noon": {
      ar: "يصل قبل الظهر",
      ur: "یہ دوپہر سے پہلے پہنچ جائے گا",
      long: {
        en: "It arrives before noon, and the driver leaves it with a neighbour when nobody is at home",
        ar: "يصل قبل الظهر، ويتركه السائق عند أحد الجيران إذا لم يكن أحد في المنزل",
        ur: "یہ دوپہر سے پہلے پہنچ جائے گا، اور گھر پر کوئی نہ ہو تو ڈرائیور اسے پڑوسی کے پاس چھوڑ دے گا",
      },
    },
    "Keep the seeds dry": {
      ar: "احفظ البذور في مكان جاف",
      ur: "بیجوں کو خشک رکھیں",
      long: {
        en: "Keep the seeds dry, and out of the sun, until the last frost of spring has passed",
        ar: "احفظ البذور في مكان جاف بعيدًا عن الشمس حتى ينتهي آخر صقيع في الربيع",
        ur: "بیجوں کو خشک اور دھوپ سے دور رکھیں، جب تک بہار کا آخری پالا گزر نہ جائے",
      },
    },
    "Sent this morning": { ar: "أُرسل هذا الصباح", ur: "آج صبح بھیجا گیا" },
    "Call us on": { ar: "اتصل بنا على", ur: "ہمیں اس نمبر پر کال کریں" },
  },
} satisfies ComponentRecord;
