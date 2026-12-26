import type { ComponentRecord, Part } from "../../component-record.ts";

const pill: Part = { role: "button", name: "Status: All" };
const paid: Part = { role: "radio", name: "Paid" };
const all: Part = { role: "radio", name: "All" };

const open = `
- 'button "Status: All" [expanded]'
- 'dialog "Status: All"':
  - radiogroup "Status":
    - text: Status All
    - radio "All" [checked]
    - text: Paid
    - radio "Paid"
    - text: Owing
    - radio "Owing"
  - button "Apply"`;

export default {
  showcase: "Filter records",
  category: "Utilities",
  use: "Shows what a list is filtered by, and opens the choices of that filter: beside it on a wide screen, and as a sheet from the bottom on a phone.",
  properties: [
    {
      name: "label",
      type: "string",
      use: "What it filters by, such as Status",
      html: "the text of ink-filter-pill-label, and the legend",
    },
    {
      name: "name",
      type: "string",
      use: "What the form sends the choice as",
      html: "name, on each radio",
    },
    {
      name: "options",
      type: "{ value: string; label: string }[]",
      use: "The choices. The first filters nothing, as All does",
      html: "a radio and its label for each, in the fieldset",
    },
    {
      name: "value",
      type: "string",
      use: "The choice, when the product keeps it",
      html: "checked, on that radio",
    },
    {
      name: "defaultValue",
      type: "string",
      default: "the first option's",
      use: "The choice to start with",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "After the choices: most often a button that sends the form, which a page without a script needs",
      html: "after the fieldset, in the panel",
    },
  ],
  events: [
    {
      when: "Another choice is made",
      html: "change, on the radio, after the pill shows it",
      react: "onValueChange(value)",
    },
  ],
  states: [
    { name: "rest", means: "A dashed line: it filters nothing" },
    { name: "open", means: "Its choices, under it", do: [{ click: pill }] },
    {
      name: "active",
      kind: "selected",
      means: "A solid line and the accent's soft fill: it filters the list, and says by what",
      do: [{ click: pill }, { click: paid }, { press: "Escape" }],
    },
    {
      name: "sheet",
      size: "phone",
      means:
        "Below 768px, its choices in a sheet from the bottom, over the page, which holds the focus until it closes",
      do: [{ click: pill }],
    },
    { name: "focus", means: "The keyboard is on it", do: [{ press: "Tab" }] },
    {
      name: "hover",
      means: "The pointer is over it",
      do: [{ hover: { role: "button", name: "Status: All" } }],
    },
    {
      name: "pressed",
      kind: "active",
      means: "It is being pressed",
      do: [{ hold: { role: "button", name: "Status: All" } }],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      from: pill,
      does: "Opens its choices, at the one that is made",
      then: { focus: all, tree: open },
    },
    {
      keys: "Escape",
      after: [{ click: pill }],
      from: pill,
      does: "Closes them, and the focus stays on the pill",
      then: { focus: pill, tree: `- 'button "Status: All"'` },
    },
  ],
  pointer: [
    {
      click: paid,
      after: [{ click: pill }],
      does: "Chooses it, and the pill shows it at once",
      then: { event: "change", tree: `- 'button "Status: Paid" [expanded]'` },
    },
  ],
  accessibility: [
    "Its panel is a dialog, which opens at the choice that is made. Below 768px it is a sheet over the page, and Tab stays in it until Escape, Apply or a tap outside closes it.",
    "Its name is what it filters by and the choice, such as Status: Paid, so it says what the list shows without being opened.",
    "The choices are the browser's own radios, in a group named after the filter.",
    "Say how many results there are once the list changes, with announce(), and leave the focus where it is.",
  ],
  recommended: [
    "A few pills in a row above a table, each for one field of its records.",
    "A button in the panel that sends the form, so that the filter works before the script has loaded.",
  ],
  mistakes: [
    "A pill whose text is the filter's name alone. It hides what the list shows.",
    "Choices that must all be made before the list changes. Use a form in a dialog.",
  ],
  examples: {
    example: {
      shows: "A filter of members by what they have paid",
      tree: `- 'button "Status: All"'`,
    },
  },
  text: {
    Status: { ar: "الحالة", ur: "حیثیت" },
    All: { ar: "الكل", ur: "سب" },
    Paid: {
      ar: "مدفوع",
      ur: "ادا شدہ",
      long: {
        en: "Paid for the whole of this year",
        ar: "مدفوع عن هذا العام كله",
        ur: "اس پورے سال کے لیے ادا شدہ",
      },
    },
    Owing: { ar: "مستحق", ur: "واجب الادا" },
    Apply: { ar: "تطبيق", ur: "لاگو کریں" },
  },
} satisfies ComponentRecord;
