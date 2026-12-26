import type { ComponentRecord, Part } from "../../component-record.ts";

const box: Part = { role: "searchbox", name: "Search members" };

export default {
  category: "Utilities",
  use: "Lets a person narrow a list by what they type, as a field of a form that also works without a script.",
  properties: [
    {
      name: "name",
      type: "string",
      use: "What the form sends the words as",
      html: "name, on the input",
    },
    {
      name: "aria-label",
      type: "string",
      use: "Its name, which says what it searches. A visible label does as well",
      html: "aria-label, on the input",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the search box's",
      html: "class, after ink-search-box",
    },
  ],
  events: [
    { when: "The words change", html: "input, on the input", react: "onChange" },
    { when: "Enter is pressed", html: "submit, on its form", react: "onSubmit, on its form" },
  ],
  states: [
    { name: "rest", means: "Empty, with a magnifier at its start" },
    { name: "focus", means: "The keyboard is in it", do: [{ press: "Tab" }] },
    {
      name: "filled",
      means: "Words typed, which the browser can clear",
      do: [{ fill: box, with: "Amina" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Goes into it", then: { focus: box } },
    {
      keys: "Escape",
      after: [{ fill: box, with: "Amina" }],
      from: box,
      does: "Clears it, as the browser does with every search input",
      then: { focus: box, tree: '- searchbox "Search members"' },
    },
  ],
  accessibility: [
    'Put it in a form with role="search" (or a search element) and name both, so that a screen reader can go straight to it.',
    "Say how many results there are once the list changes, with announce(), and leave the focus in the box.",
  ],
  recommended: [
    "Above a table or a list, to find a record by a word in it.",
    "Give the form an action and the input a name, so that the search works before the script has loaded.",
  ],
  mistakes: [
    "A search that runs on every key while a server answers slowly. Wait a moment after the last key.",
    "Moving the focus to the results as they change. A person is still typing.",
  ],
  examples: {
    example: {
      shows: "A search of the members",
      tree: `
- search "Members":
  - searchbox "Search members"`,
    },
  },
  text: {
    Members: { ar: "الأعضاء", ur: "اراکین" },
    "Search members": {
      ar: "ابحث في الأعضاء",
      ur: "اراکین میں تلاش کریں",
      long: {
        en: "Search the members of the garden by name or by email",
        ar: "ابحث في أعضاء الحديقة بالاسم أو بالبريد الإلكتروني",
        ur: "باغ کے اراکین کو نام یا ای میل سے تلاش کریں",
      },
    },
  },
} satisfies ComponentRecord;
