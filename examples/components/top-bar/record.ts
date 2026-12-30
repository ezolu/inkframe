import type { ComponentRecord, Part } from "../../component-record.ts";

const name: Part = { role: "link", name: "Tansy Lane" };
const search: Part = { role: "button", name: "Search" };

export default {
  category: "Navigation",
  use: "Says which app or page this is at the top of a phone, with an action or two.",
  properties: [
    {
      name: "children",
      type: "ReactNode",
      use: "The app's name or the page's title, at the start. Whatever follows it is at the end",
      html: "the elements in a header element",
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<header />",
      use: "Another element to be, such as <div /> on a page that has a header",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the top bar's",
      html: "class, after ink-top-bar",
    },
  ],
  variables: {
    "--ink-color-scheme-on-ink":
      "The colour scheme of what is on it. base.css sets it in Light, so that a browser that forces dark mode leaves a menu here light",
  },
  events: [],
  states: [
    { name: "rest", means: "The name at the start, and the actions at the end" },
    { name: "hover", means: "The pointer is over an action", do: [{ hover: search }] },
    {
      name: "focus",
      means: "The keyboard is on an action",
      do: [{ focus: name }, { press: "Tab" }],
    },
    {
      name: "focus-name",
      kind: "focus",
      means: "The keyboard is on the name",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the name, when it is a link", then: { focus: name } },
    { keys: "Tab", from: name, does: "Moves to the first action", then: { focus: search } },
  ],
  accessibility: [
    "It is a header element, the banner of the page. The page has one banner that is shown at a time.",
    "Each icon button has its own name.",
  ],
  recommended: [
    "In an app frame, where it is there below 768px and stays at the top while the page scrolls.",
    "One or two quiet icon buttons, such as search. They are drawn for the ink.",
  ],
  mistakes: [
    "The sections of the app. On a phone those are in the dock.",
    "The main action of the page. That belongs in its content, where there is room for its name.",
  ],
  examples: {
    example: {
      shows: "An app's name and a search",
      tree: `
- banner:
  - link "Tansy Lane":
    - /url: "#start"
  - button "Search"`,
    },
  },
  text: {
    "Tansy Lane": {
      ar: "تانسي لين",
      ur: "ٹینزی لین",
      long: {
        en: "Tansy Lane Community Garden and Seed Library",
        ar: "حديقة تانسي لين المجتمعية ومكتبة البذور",
        ur: "ٹینزی لین کمیونٹی گارڈن اور بیجوں کی لائبریری",
      },
    },
    Search: { ar: "بحث", ur: "تلاش" },
  },
} satisfies ComponentRecord;
