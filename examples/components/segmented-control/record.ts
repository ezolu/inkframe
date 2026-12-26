import type { ComponentRecord, Part } from "../../component-record.ts";

const option = (name: string): Part => ({ role: "radio", name });

export default {
  category: "Utilities",
  use: "Switches between a few views of the same list, side by side, one of them always chosen.",
  properties: [
    {
      name: "name",
      type: "string",
      use: "What the form sends the choice as",
      html: "name, on each radio",
    },
    {
      name: "options",
      type: "{ value: string; label: string }[]",
      use: "Two to five views, each a word or two",
      html: "a label holding a radio and its text, for each",
    },
    {
      name: "value",
      type: "string",
      use: "The choice, when the product keeps it",
      html: "checked, on that radio",
    },
    { name: "defaultValue", type: "string", use: "The choice to start with" },
    {
      name: "aria-label",
      type: "string",
      use: "Its name, which says what is chosen",
      html: "aria-label",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the control's",
      html: "class, after ink-segmented-control",
    },
  ],
  events: [{ when: "Another view is chosen", html: "change", react: "onValueChange(value)" }],
  states: [
    { name: "rest", means: "The filled option is the choice" },
    {
      name: "hover",
      means: "The pointer is over another option",
      do: [{ hover: option("Active") }],
    },
    { name: "focus", means: "The keyboard is on the choice", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the option that is the choice", then: { focus: option("All") } },
    {
      keys: "ArrowRight",
      from: option("All"),
      does: "Chooses the option after it",
      then: { focus: option("Active"), event: "change", tree: '- radio "Active" [checked]' },
    },
  ],
  pointer: [
    {
      click: option("Lapsed"),
      does: "Chooses it",
      then: { event: "change", tree: '- radio "Lapsed" [checked]' },
    },
  ],
  accessibility: [
    "The options are the browser's own radios, so a form sends the choice without a script, and the arrows move between them. From right to left, its script turns the arrows round in Safari too.",
    "A finger can hit each option within 44px. Keep other controls out of that area.",
  ],
  recommended: ["Two to five views of one list, such as All, Active and Lapsed."],
  mistakes: [
    "Options that do something, such as Delete. Those are buttons.",
    "So many options that their words are cut. Use a filter pill.",
  ],
  examples: {
    example: {
      shows: "Which members a list shows",
      tree: `
- radiogroup "Show":
  - radio "All" [checked]
  - text: All
  - radio "Active"
  - text: Active
  - radio "Lapsed"
  - text: Lapsed`,
    },
  },
  text: {
    Show: { ar: "اعرض", ur: "دکھائیں" },
    All: { ar: "الكل", ur: "سب" },
    Active: {
      ar: "النشطون",
      ur: "فعال",
      long: { en: "Active this season", ar: "النشطون في هذا الموسم", ur: "اس موسم میں فعال" },
    },
    Lapsed: { ar: "المنقطعون", ur: "غیر فعال" },
  },
} satisfies ComponentRecord;
