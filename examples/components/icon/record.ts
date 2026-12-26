import type { ComponentRecord, Part } from "../../component-record.ts";

const next: Part = { role: "button", name: "Next step" };

export default {
  category: "Content",
  use: "Says at a glance what a control does or what state something is in.",
  properties: [
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "14px, 16px or 20px, to go in a control of the same name",
      html: "data-size",
    },
    {
      name: "aria-label",
      type: "string",
      use: "What the icon says, when no text beside it does. Without one, a screen reader passes it by",
      html: 'role="img" and aria-label, in place of aria-hidden="true"',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the icon's",
      html: "class, after ink-icon",
    },
  ],
  events: [],
  states: [
    { name: "decorative", means: "The text beside it says the same, so only the text is read out" },
    { name: "named", means: "It says something that no text does", example: "named" },
    { name: "sizes", means: "Compact, default and comfortable", example: "sizes" },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Moves to the control that the icon is in. An icon is never a stop of its own",
      then: { focus: next },
    },
  ],
  accessibility: [
    "An icon that stands alone needs a name, in the page's language. In a control, name the control instead.",
    "Name what it means, such as Arrived, and not what it shows, such as Check mark.",
    "An icon that points along the line, such as an arrow or a list, is turned round in a right-to-left page. A clock, a check mark or a play button is not.",
  ],
  recommended: [
    "Beside a label that people look for often.",
    "The same icon for the same thing in the whole app.",
  ],
  mistakes: [
    "A name that repeats the text beside it. A screen reader says it twice.",
    "An arrow chosen by the page's language. The same one is turned round by itself.",
    "The icon as the source of an img in HTML. It then has neither the colour of the text nor its direction.",
  ],
  examples: {
    example: { shows: "An icon beside the label of a button", tree: '- button "Next step"' },
    named: {
      shows: "An icon that alone says a state",
      tree: `- text: Delivery 1042
- img "Arrived"`,
    },
    sizes: { shows: "The three sizes", tree: "- text: Compact Default Comfortable" },
  },
  text: {
    "Next step": {
      ar: "الخطوة التالية",
      ur: "اگلا مرحلہ",
      long: {
        en: "Go on to the next step and choose who takes part",
        ar: "الانتقال إلى الخطوة التالية واختيار المشاركين",
        ur: "اگلے مرحلے پر جائیں اور شرکت کرنے والوں کو منتخب کریں",
      },
    },
    "Delivery 1042": { ar: "التوصيل 1042", ur: "ترسیل 1042" },
    Arrived: { ar: "وصل", ur: "پہنچ گئی" },
    Compact: { ar: "مضغوط", ur: "مختصر" },
    Default: { ar: "افتراضي", ur: "طے شدہ" },
    Comfortable: { ar: "مريح", ur: "آرام دہ" },
  },
} satisfies ComponentRecord;
