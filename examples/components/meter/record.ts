import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Data",
  use: "Shows an amount within a known range, such as the storage or the seats an account has used.",
  properties: [
    {
      name: "label",
      type: "ReactNode",
      use: "What is measured. It names the meter",
      html: "the text of .ink-meter-label, named by the bar's aria-labelledby",
    },
    { name: "value", type: "number", use: "The amount", html: 'aria-valuenow="12" on the bar' },
    {
      name: "min",
      type: "number",
      default: "0",
      use: "The least it can be",
      html: "aria-valuemin",
    },
    {
      name: "max",
      type: "number",
      default: "100",
      use: "The most it can be",
      html: "aria-valuemax",
    },
    {
      name: "valueText",
      type: "string",
      use: "The amount in the app's own words, such as 7.5 GB of 10 GB. Left out, a percentage",
      html: "aria-valuetext on the bar, and the same in .ink-meter-value",
    },
    {
      name: "status",
      type: '"neutral" | "success" | "warning" | "error"',
      default: '"neutral"',
      use: "Whether the amount is fine or needs care, in a shared status colour",
      html: 'data-status="warning" on .ink-meter',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the meter's",
      html: "class, after ink-meter",
    },
  ],
  events: [],
  variables: {
    "--ink-meter-value": "How much of the bar is filled, as a percentage",
    "--ink-meter-fill": "The colour of the filled part",
  },
  states: [{ name: "rest", means: "An amount that is fine, and one that needs care soon" }],
  keyboard: [
    { keys: "Tab", does: "Passes over it: it is not a control", then: { focus: "nothing" } },
  ],
  accessibility: [
    "Its label says what is measured, and its value text says the amount in words a person uses.",
    "Its status colour is never all it says: the words beside it, or near it, say what to do.",
  ],
  recommended: [
    "A meter for an amount that stays, such as storage used. For a task that will end, progress.",
    "A warning status once the amount is near its limit, with a word on what to do about it.",
  ],
  mistakes: [
    "A meter for how far a task has got. A screen reader calls it a meter, not progress.",
    "A colour alone to say an account is nearly full.",
  ],
  examples: {
    example: {
      shows: "An amount that is fine, and one near its limit",
      tree: `
- text: Seats used
- meter "Seats used"
- text: Storage
- meter "Storage"`,
    },
  },
  text: {
    "Seats used": { ar: "المقاعد المستخدمة", ur: "استعمال شدہ نشستیں" },
    "12 of 20": { ar: "12 من 20", ur: "20 میں سے 12" },
    Storage: {
      ar: "التخزين",
      ur: "اسٹوریج",
      long: {
        en: "Storage used by the files of every project in this account",
        ar: "التخزين الذي تستخدمه ملفات كل مشروع في هذا الحساب",
        ur: "اس اکاؤنٹ کے ہر منصوبے کی فائلوں کا استعمال شدہ اسٹوریج",
      },
    },
    "9.2 GB of 10 GB": { ar: "9.2 غيغابايت من 10 غيغابايت", ur: "10 جی بی میں سے 9.2 جی بی" },
  },
} satisfies ComponentRecord;
