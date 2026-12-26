import type { ComponentRecord, Part, Step } from "../../component-record.ts";

const herb: Part = { role: "combobox", name: "Herb" };
const typedM: Step[] = [{ fill: herb, with: "m" }];

const filtered = `
- combobox "Herb" [expanded]: m
- listbox "Herb":
  - option "Mint"
  - option "Rosemary"
  - option "Thyme"`;

export default {
  category: "Forms",
  use: "Takes one of many options, which a person finds by typing a few of its letters.",
  properties: [
    {
      name: "options",
      type: "(string | { value: string; label?: string; disabled?: boolean })[]",
      use: "What can be chosen. The product supplies them, and may change them as a person types",
      html: "option elements of a datalist, which the input names with list. Without the script they are the browser's own suggestions",
    },
    {
      name: "name",
      type: "string",
      use: "What a form sends the value as, as an input's name",
      html: "name on the input",
    },
    {
      name: "loading",
      type: "boolean",
      use: "The options are still coming",
      html: 'data-state="loading" on the ink-combobox',
    },
    {
      name: "error",
      type: "string",
      use: "Why the options could not be had, which is shown and said",
      html: 'data-state="error" and data-error on the ink-combobox',
    },
    {
      name: "filtered",
      type: "boolean",
      default: "false",
      use: "The product filters the options itself, as a search on its server does",
      html: "data-unfiltered on the ink-combobox",
    },
    {
      name: "noResultsLabel",
      type: "string",
      default: '"No results"',
      use: "Shown and said when nothing matches",
      html: "data-no-results on the ink-combobox",
    },
    {
      name: "resultLabel",
      type: "string",
      default: '"{count} result"',
      use: "Said when one option matches",
      html: "data-result on the ink-combobox",
    },
    {
      name: "resultsLabel",
      type: "string",
      default: '"{count} results"',
      use: "Said when any other number match, with {count} where the number goes",
      html: "data-results on the ink-combobox",
    },
    {
      name: "loadingLabel",
      type: "string",
      default: '"Loading…"',
      use: "Shown and said while the options are coming",
      html: "data-loading on the ink-combobox",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-combobox",
    },
  ],
  events: [
    {
      when: "A person types, which filters the options",
      html: "input on the input",
      react: "onChange",
    },
    {
      when: "An option is chosen, which puts it in the input",
      html: "change on the input, and ink-choose on the ink-combobox, whose detail is the value",
      react: "onChoose(value)",
    },
  ],
  variables: {
    "--ink-anchor-x":
      "Where it stands across the page, set by its script beside the button that opens it",
    "--ink-anchor-y":
      "Where it stands down the page, set by its script beside the button that opens it",
    "--ink-anchor-width": "How wide its list is, set by its script to the width of its field",
    "--ink-page-ring":
      "The page's focus ring, which it keeps even when its markup sits in the sidebar or the top bar",
  },
  states: [
    { name: "rest", means: "An input, with nothing typed" },
    { name: "filtered", means: "The options that hold what is typed", do: typedM },
    {
      name: "chosen",
      means: "One option, which the arrows are at",
      do: [...typedM, { press: "ArrowDown" }],
    },
    {
      name: "no-results",
      means: "Nothing matches what is typed",
      do: [{ fill: herb, with: "zz" }],
    },
    {
      name: "loading",
      example: "loading",
      means: "The options are still coming",
      do: [{ fill: { role: "combobox", name: "Supplier" }, with: "a" }],
    },
    {
      name: "error",
      example: "error",
      means: "The options could not be had",
      do: [{ fill: { role: "combobox", name: "Supplier" }, with: "a" }],
    },
    { name: "focus", means: "The keyboard is in the input", do: [{ press: "Tab" }] },
    {
      name: "hover",
      means: "The pointer is over the input",
      do: [{ hover: { role: "combobox", name: "Herb" } }],
    },
  ],
  keyboard: [
    {
      keys: "ArrowDown",
      from: herb,
      does: "Opens the list, at its first option",
      then: { focus: herb, tree: '- option "Basil" [selected]' },
    },
    {
      keys: "ArrowDown",
      after: typedM,
      from: herb,
      does: "Moves to the next option that is left",
      then: { focus: herb, tree: filtered.replace('"Mint"', '"Mint" [selected]') },
    },
    {
      keys: "ArrowUp",
      after: typedM,
      from: herb,
      does: "Moves from the first option to the last",
      then: { focus: herb, tree: '- option "Thyme" [selected]' },
    },
    {
      keys: "Enter",
      after: [...typedM, { press: "ArrowDown" }],
      from: herb,
      does: "Chooses the option, puts it in the input and closes the list",
      then: { focus: herb, event: "change", tree: '- combobox "Herb": Mint' },
    },
    {
      keys: "Escape",
      after: typedM,
      from: herb,
      does: "Closes the list, and leaves the focus in the input",
      then: { focus: herb, tree: '- combobox "Herb": m' },
    },
    {
      keys: "Escape",
      after: [...typedM, { press: "Escape" }],
      from: herb,
      does: "Pressed again, empties the input",
      then: { focus: herb, tree: '- combobox "Herb"' },
    },
  ],
  pointer: [
    {
      click: { role: "option", name: "Rosemary" },
      after: typedM,
      does: "Chooses the option, and closes the list",
      then: { focus: herb, tree: '- combobox "Herb": Rosemary' },
    },
  ],
  accessibility: [
    "Give it a label, as any field. The list of options takes the same name.",
    "Say the number of results in the page's language with resultLabel and resultsLabel, and what nothing matching means with noResultsLabel.",
    "Without the script, the options are the browser's own suggestions, and a person may type something that is not one. Check what the form sends.",
  ],
  recommended: [
    "A long list, such as of countries, plants or customers, where scrolling a select would be slow.",
    "Options that the product finds on its server as a person types, with loading and error.",
  ],
  mistakes: [
    "A few options. A select or radios show them all at once.",
    "Actions. They belong in a menu, or in the command palette.",
  ],
  examples: {
    example: {
      shows: "A herb, found among many by typing",
      tree: `
- text: Herb
- combobox "Herb"`,
    },
    loading: {
      shows: "Options that are still being found",
      tree: `
- text: Supplier
- combobox "Supplier"`,
    },
    error: {
      shows: "Options that could not be found",
      tree: `
- text: Supplier
- combobox "Supplier"`,
    },
  },
  text: {
    Herb: {
      ar: "عشبة",
      ur: "جڑی بوٹی",
      long: {
        en: "The herb to grow in this bed this season",
        ar: "العشبة التي ستُزرع في هذا الحوض هذا الموسم",
        ur: "وہ جڑی بوٹی جو اس موسم میں اس کیاری میں اگائی جائے گی",
      },
    },
    Supplier: { ar: "المورّد", ur: "سپلائر" },
    Basil: { ar: "ريحان", ur: "نیازبو" },
    Chives: { ar: "ثوم معمر", ur: "چائیوز" },
    Coriander: { ar: "كزبرة", ur: "دھنیا" },
    Dill: { ar: "شبت", ur: "سویا" },
    Mint: { ar: "نعناع", ur: "پودینہ" },
    Parsley: { ar: "بقدونس", ur: "اجمود" },
    Rosemary: { ar: "إكليل الجبل", ur: "روزمیری" },
    Sage: { ar: "مريمية", ur: "سیج" },
    Thyme: { ar: "زعتر", ur: "اجوائن" },
    "No herb has that name": { ar: "لا توجد عشبة بهذا الاسم", ur: "اس نام کی کوئی جڑی بوٹی نہیں" },
    "Finding suppliers": { ar: "جارٍ البحث عن الموردين", ur: "سپلائر تلاش کیے جا رہے ہیں" },
    "Suppliers could not be found. Try again": {
      ar: "تعذّر العثور على الموردين. حاول مرة أخرى",
      ur: "سپلائر نہیں مل سکے۔ دوبارہ کوشش کریں",
    },
  },
} satisfies ComponentRecord;
