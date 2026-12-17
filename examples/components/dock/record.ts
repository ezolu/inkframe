import type { ComponentRecord, Part } from "../../component-record.ts";

const beds: Part = { role: "link", name: "Beds" };
const visits: Part = { role: "link", name: "Visits" };

export default {
  use: "Leads to the main sections of an app from a bar that floats at the bottom of a phone.",
  properties: [
    {
      name: "children",
      type: "ReactNode",
      use: "Three to five of DockItem, each an icon and a name",
      html: "a list item for each, in the ul of a nav element",
    },
    {
      name: "aria-label",
      type: "string",
      use: "What a screen reader calls the sections, such as Main. Or aria-labelledby",
      html: "aria-label",
    },
    {
      name: "DockItem: href",
      type: "string",
      use: "Where the section is",
      html: "href, on an a element with the class ink-dock-item",
    },
    {
      name: "DockItem: aria-current",
      type: '"page" | "true"',
      use: '"page" on the section that is open, and "true" on one that the open page is a part of',
      html: "aria-current",
    },
    {
      name: "DockItem: render",
      type: "ReactElement",
      default: "<a />",
      use: "The link of the app's router. A <button /> for what opens something instead",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the dock's",
      html: "class, after ink-dock",
    },
  ],
  events: [
    {
      when: "A section is clicked, tapped or followed with a key",
      html: "click",
      react: "onClick",
    },
  ],
  states: [
    { name: "rest", means: "The open section has a fill, heavier type and a bar above it" },
    { name: "hover", means: "The pointer is over another section", do: [{ hover: visits }] },
    { name: "focus", means: "The keyboard is on a section", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the first section", then: { focus: beds } },
    { keys: "Tab", from: beds, does: "Moves to the next section", then: { focus: visits } },
    { keys: "Enter", from: visits, does: "Goes to the section", then: { event: "click" } },
  ],
  pointer: [{ click: visits, does: "Goes to the section", then: { event: "click" } }],
  accessibility: [
    "Every icon has its name under it, since an icon alone is a guess.",
    'Put aria-current="page" on the open section. A screen reader says it, and the fill, the type and the bar show it without depending on colour.',
    "Give it the same name as the navigation of the sidebar. Only one of the two is there at a time.",
  ],
  recommended: [
    "In an app frame, where it is there below 768px, after the content and clear of its last line.",
    "Names of one short word. A longer one takes a second line.",
    "With more than five sections, the four most used and then More, which leads to the others.",
  ],
  mistakes: [
    "An action, such as sending or deleting. The dock goes to places.",
    "Fixed to the screen by the app's own styles. It then covers the end of the page, which the app frame keeps clear.",
  ],
  examples: {
    example: {
      shows: "Four sections, the first of them open",
      tree: `
- navigation "Main":
  - list:
    - listitem:
      - link "Beds":
        - /url: "#beds"
    - listitem:
      - link "Visits":
        - /url: "#visits"
    - listitem:
      - link "Members":
        - /url: "#members"
    - listitem:
      - link "Settings":
        - /url: "#settings"`,
    },
  },
  text: {
    Main: { ar: "الرئيسية", ur: "مرکزی" },
    Beds: { ar: "الأحواض", ur: "کیاریاں" },
    Visits: { ar: "الزيارات", ur: "دورے" },
    Members: {
      ar: "الأعضاء",
      ur: "اراکین",
      long: { en: "Members and friends", ar: "الأعضاء والأصدقاء", ur: "اراکین اور دوست" },
    },
    Settings: {
      ar: "الإعدادات",
      ur: "ترتیبات",
      long: { en: "Account settings", ar: "إعدادات الحساب", ur: "اکاؤنٹ کی ترتیبات" },
    },
  },
} satisfies ComponentRecord;
