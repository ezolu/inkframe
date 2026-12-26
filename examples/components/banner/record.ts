import type { ComponentRecord, Part } from "../../component-record.ts";

const choose: Part = { role: "link", name: "Choose a plan" };

export default {
  category: "Feedback",
  use: "Says what concerns the whole app, such as a trial that ends, across the top of the page.",
  properties: [
    {
      name: "status",
      type: '"success" | "information" | "warning" | "error"',
      use: "What it is about. It sets the colour and the icon, which are the same in every app, and how soon a screen reader says it",
      html: "data-status, with the status's icon first and its role: status for success and information, alert for a warning or an error",
    },
    {
      name: "title",
      type: "ReactNode",
      use: "What it is about, in a few words",
      html: "a p element with the class ink-banner-title, in a div with the class ink-banner-body",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "More about it, and what to do",
      html: "a div with the class ink-banner-text, after the title",
    },
    {
      name: "action",
      type: "ReactNode",
      use: "A link or a button that deals with it",
      html: "in a div with the class ink-banner-action, last in the body",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the banner's",
      html: "class, after ink-banner",
    },
  ],
  events: [],
  states: [
    { name: "warning", means: "Something the whole app is affected by, and what to do about it" },
    { name: "focus", means: "The keyboard is on its action", do: [{ press: "Tab" }] },
  ],
  keyboard: [{ keys: "Tab", does: "Moves to its action", then: { focus: choose } }],
  pointer: [{ click: choose, does: "Follows its action", then: { event: "click" } }],
  accessibility: [
    "Say the status in words. The colour and the icon are for those who see them.",
    "Put it first in the page or the sheet, so that it is read before what it concerns.",
    "It never goes by itself. It goes when what it says is dealt with.",
  ],
  recommended: [
    "One at a time, at the top of the page or of the app frame's sheet, from edge to edge.",
    "For what lasts: a trial that ends, a payment that failed, work on the service.",
    "An alert instead for one part of a page, and a toast for brief news.",
  ],
  mistakes: [
    "News of what a person just did, such as a saved form. That is a toast.",
    "Several banners at once. Nobody reads past the first.",
    "A banner for marketing. People learn to ignore it, and then miss the one that matters.",
  ],
  examples: {
    example: {
      shows: "A trial that ends soon, with a link to choose a plan",
      tree: `
- alert:
  - paragraph: Your trial ends in 3 days
  - text: Choose a plan to keep your shop open.
  - link "Choose a plan":
    - /url: "#plan"`,
    },
  },
  text: {
    "Your trial ends in 3 days": {
      ar: "تنتهي تجربتك خلال 3 أيام",
      ur: "آپ کی آزمائش 3 دن میں ختم ہو رہی ہے",
    },
    "Choose a plan to keep your shop open.": {
      ar: "اختر خطة لتبقى متجرك مفتوحًا.",
      ur: "اپنی دکان کھلی رکھنے کے لیے پلان چنیں۔",
      long: {
        en: "Choose a plan before then to keep your shop open and your customers' orders coming.",
        ar: "اختر خطة قبل ذلك ليبقى متجرك مفتوحًا وتستمر طلبات عملائك.",
        ur: "اس سے پہلے پلان چنیں تاکہ آپ کی دکان کھلی رہے اور گاہکوں کے آرڈر آتے رہیں۔",
      },
    },
    "Choose a plan": { ar: "اختر خطة", ur: "پلان چنیں" },
  },
} satisfies ComponentRecord;
