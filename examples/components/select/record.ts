import type { ComponentRecord, Part } from "../../component-record.ts";

const country: Part = { role: "combobox", name: "Country" };

export default {
  category: "Forms",
  use: "Lets a person choose one thing from a list that is too long to show.",
  properties: [
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "Its height: 32px, 36px or 44px",
      html: 'data-size="comfortable"',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "The choices",
      html: "option elements, in optgroup elements if they need headings",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "It cannot be used now, and is not sent with the form",
      html: "disabled",
    },
    {
      name: "required",
      type: "boolean",
      default: "false",
      use: "The form cannot be sent until a choice with a value is made",
      html: "required",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the select's",
      html: "class, after ink-select",
    },
  ],
  events: [{ when: "A person chooses something else", html: "change", react: "onChange" }],
  states: [
    { name: "rest", means: "Shows what is chosen" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: country }] },
    { name: "focus", means: "The keyboard is on it", do: [{ press: "Tab" }] },
    {
      name: "invalid",
      example: "invalid",
      means: "A choice has to be made, and an error says so",
    },
    {
      name: "invalid-focus",
      example: "invalid",
      means: "A choice has to be made, and a person is here to make it",
      do: [{ press: "Tab" }],
    },
    { name: "disabled", example: "disabled", means: "It cannot be used now" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the select", then: { focus: country } },
    {
      keys: "w",
      from: country,
      does: "Goes to the next choice that starts with it",
      then: { focus: country, tree: '- option "Wales" [selected]' },
    },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  pointer: [{ click: country, does: "Opens the list", then: { focus: country } }],
  accessibility: [
    "Its name comes from the label of the field it is in.",
    "The list is the browser's own, so it works as a person's phone, keyboard and screen reader expect.",
    "The keys that open the list and move through it are those of the person's system.",
  ],
  recommended: [
    "From about six choices, when a person knows what they are looking for.",
    "A first choice without a value, such as Choose a country, when none is more likely than the others.",
  ],
  mistakes: [
    "Two or three choices behind a select. Show them all at once.",
    "Going to another page as soon as something is chosen. A keyboard may pass several choices on its way.",
    "A label only in the first choice. It is gone once something else is chosen.",
  ],
  examples: {
    example: {
      shows: "A choice from a list",
      tree: `
- text: Country
- combobox "Country":
  - option "Scotland" [selected]
  - option "Wales"
  - option "Northern Ireland"`,
    },
    sizes: {
      shows: "The three heights",
      tree: `
- text: Compact
- combobox "Compact":
  - option "Scotland" [selected]
- text: Default
- combobox "Default":
  - option "Scotland" [selected]
- text: Comfortable
- combobox "Comfortable":
  - option "Scotland" [selected]`,
    },
    invalid: {
      shows: "A choice that has to be made",
      tree: `
- text: Country
- combobox "Country" [invalid]:
  - option "Choose a country" [selected]
  - option "Scotland"
  - option "Wales"
  - option "Northern Ireland"
- alert: Choose the country we deliver to`,
    },
    disabled: {
      shows: "A select that cannot be used now",
      tree: `
- text: Country
- combobox "Country" [disabled]:
  - option "Scotland" [selected]
  - option "Wales"
  - option "Northern Ireland"`,
    },
  },
  text: {
    Country: { ar: "البلد", ur: "ملک" },
    "Choose a country": { ar: "اختر بلدًا", ur: "ملک منتخب کریں" },
    "Choose the country we deliver to": {
      ar: "اختر البلد الذي نوصل إليه",
      ur: "وہ ملک منتخب کریں جہاں ہم ترسیل کریں",
    },
    Scotland: {
      ar: "اسكتلندا",
      ur: "اسکاٹ لینڈ",
      long: {
        en: "Scotland, with Orkney, Shetland and the Western Isles",
        ar: "اسكتلندا، مع أوركني وشتلاند والجزر الغربية",
        ur: "اسکاٹ لینڈ، بشمول اورکنی، شیٹ لینڈ اور مغربی جزائر",
      },
    },
    Wales: { ar: "ويلز", ur: "ویلز" },
    "Northern Ireland": { ar: "أيرلندا الشمالية", ur: "شمالی آئرلینڈ" },
    Compact: { ar: "مضغوط", ur: "مختصر" },
    Default: { ar: "افتراضي", ur: "معمول کا" },
    Comfortable: { ar: "مريح", ur: "کشادہ" },
  },
} satisfies ComponentRecord;
