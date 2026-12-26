import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Data",
  featured: 8,
  use: "Shows how far a task has got, such as an import, with or without a known total.",
  properties: [
    {
      name: "label",
      type: "ReactNode",
      use: "What is going on. It names the bar",
      html: "the text of .ink-progress-label, named by the bar's aria-labelledby",
    },
    {
      name: "value",
      type: "number",
      use: "How much is done, out of 100. Left out, the total is not known yet and the bar moves along",
      html: 'aria-valuenow="40" and style="--ink-progress-value: 40%" on the bar, with the share in .ink-progress-value',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the progress's",
      html: "class, after ink-progress",
    },
  ],
  events: [],
  variables: { "--ink-progress-value": "How much of the bar is filled, as a percentage" },
  states: [
    {
      name: "rest",
      means: "One task 40% done, and another whose total is not known yet",
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Passes over it: it is not a control", then: { focus: "nothing" } },
  ],
  accessibility: [
    "Its label says what is going on, so that a screen reader says more than a number.",
    "The share is read from the bar, so its text beside the bar is hidden from screen readers.",
    "It does not read out each change by itself. Say when the task begins and ends, not every percentage.",
  ],
  recommended: [
    "A value as soon as the total is known, such as the size of a file being sent.",
    "Progress for a task that will end. For an amount within a range, such as storage used, a meter.",
  ],
  mistakes: [
    "A meter for a task, or progress for an amount: a screen reader names them differently.",
    "A bar that jumps back. A task that starts again is a new one, with its own label.",
  ],
  examples: {
    example: {
      shows: "A task with a known total, and one without",
      tree: `
- text: Importing contacts
- progressbar "Importing contacts"
- text: Preparing the export
- progressbar "Preparing the export"`,
    },
  },
  text: {
    "Importing contacts": {
      ar: "جارٍ استيراد جهات الاتصال",
      ur: "رابطے درآمد ہو رہے ہیں",
      long: {
        en: "Importing the contacts from your old address book into this account",
        ar: "جارٍ استيراد جهات الاتصال من دفتر عناوينك القديم إلى هذا الحساب",
        ur: "آپ کی پرانی پتوں کی کتاب سے رابطے اس اکاؤنٹ میں درآمد ہو رہے ہیں",
      },
    },
    "Preparing the export": { ar: "جارٍ تجهيز التصدير", ur: "برآمد تیار ہو رہی ہے" },
  },
} satisfies ComponentRecord;
