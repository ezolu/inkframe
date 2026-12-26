import type { ComponentRecord, Part } from "../../component-record.ts";

const start: Part = { role: "link", name: "Tansy Lane" };
const beds: Part = { role: "link", name: "Beds" };
const members: Part = { role: "link", name: "Members" };
const account: Part = { role: "button", name: "Your account" };

export default {
  category: "Navigation",
  use: "Leads to the few sections of an app, from the top of every page.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "Of TopNavigation: which navigation this is, in the page's language. It has to have this, or aria-labelledby with the id of a text that says it",
      html: "aria-label, on the nav",
    },
    {
      name: "name",
      type: "ReactNode",
      use: "Of TopNavigation: which app this is, as an AppName that leads to its start",
      html: "An ink-app-name, before the nav",
    },
    {
      name: "end",
      type: "ReactNode",
      use: "Of TopNavigation: what is at hand on every page, such as a button for the person's account",
      html: "ink-top-navigation-end, after the nav",
    },
    {
      name: "href",
      type: "string",
      use: "Of TopNavigationLink: the section it leads to",
      html: "href",
    },
    {
      name: "current",
      type: "boolean",
      default: "false",
      use: "Of TopNavigationLink: the page that is open is in this section",
      html: 'aria-current="page"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<a />",
      use: "Of TopNavigationLink: the link of the app's router, such as <RouterLink to='/beds' />, which then says where it goes",
    },
    {
      name: "className",
      type: "string",
      use: "Of each part: classes of the app's own, which win over the component's",
      html: "class, after ink-top-navigation or ink-top-navigation-link",
    },
  ],
  events: [
    {
      when: "A section is clicked, tapped or followed with a key",
      html: "click",
      react: "onClick of the TopNavigationLink",
    },
  ],
  variables: {
    "--ink-top-navigation-width":
      "How wide what is in it gets, at the middle: all the room there is, or 1088px in a simple layout whose content is centred",
  },
  states: [
    { name: "rest", means: "The section that is open has a line under it" },
    { name: "hover", means: "The pointer is over a section", do: [{ hover: beds }] },
    {
      name: "focus",
      means: "The keyboard is on a section",
      do: [{ focus: beds }, { press: "Shift" }],
    },
    { name: "many", example: "many", means: "More sections than the line can hold" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the app's name", then: { focus: start } },
    { keys: "Tab", from: start, does: "Moves to the first section", then: { focus: beds } },
    {
      keys: "Tab",
      from: members,
      does: "Moves from the last section to what is at the end",
      then: { focus: account },
    },
    { keys: "Enter", from: beds, does: "Goes to that section", then: { event: "click" } },
  ],
  pointer: [{ click: beds, does: "Goes to that section", then: { event: "click" } }],
  accessibility: [
    "The sections are a list of links, and the arrow keys do nothing on them. Tab goes from one to the next.",
    "In a narrow place the sections stand under the name and what is at the end. The keyboard still goes through the sections first.",
    "A page with another navigation needs a name for each, such as Main and Settings.",
  ],
  recommended: [
    "An app with up to about six sections, on every page and in the same order.",
    "In a simple layout, or at the top of a layout of the app's own.",
  ],
  mistakes: [
    "Sections of sections. An app with that many needs a column of them, and not a line.",
    "Main actions, such as one that adds something. Those belong in the page they are about.",
    "Two sections marked as open.",
  ],
  examples: {
    example: {
      shows: "An app with three sections",
      tree: `
- banner:
  - link "Tansy Lane":
    - /url: "#start"
  - navigation "Main":
    - list:
      - listitem:
        - link "Beds":
          - /url: "#beds"
      - listitem:
        - link "Seeds":
          - /url: "#seeds"
      - listitem:
        - link "Members":
          - /url: "#members"
  - button "Your account"`,
    },
    many: {
      shows: "More sections than fit on a phone",
      tree: `
- banner:
  - link "Tansy Lane":
    - /url: "#start"
  - navigation "Main":
    - list:
      - listitem:
        - link "Beds":
          - /url: "#beds"
      - listitem:
        - link "Seeds":
          - /url: "#seeds"
      - listitem:
        - link "Members":
          - /url: "#members"
      - listitem:
        - link "Tools":
          - /url: "#tools"
      - listitem:
        - link "Events":
          - /url: "#events"
      - listitem:
        - link "Orders":
          - /url: "#orders"
      - listitem:
        - link "Reports":
          - /url: "#reports"
      - listitem:
        - link "Settings":
          - /url: "#settings"
  - button "Your account"`,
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
    Main: { ar: "الرئيسي", ur: "مرکزی" },
    "Your account": { ar: "حسابك", ur: "آپ کا اکاؤنٹ" },
    Beds: { ar: "الأحواض", ur: "کیاریاں" },
    Seeds: {
      ar: "البذور",
      ur: "بیج",
      long: {
        en: "Seeds, bulbs and young plants",
        ar: "البذور والأبصال والشتلات",
        ur: "بیج، گانٹھیں اور چھوٹے پودے",
      },
    },
    Members: { ar: "الأعضاء", ur: "اراکین" },
    Tools: { ar: "الأدوات", ur: "اوزار" },
    Events: { ar: "الفعاليات", ur: "تقریبات" },
    Orders: { ar: "الطلبات", ur: "آرڈرز" },
    Reports: { ar: "التقارير", ur: "رپورٹس" },
    Settings: { ar: "الإعدادات", ur: "ترتیبات" },
  },
} satisfies ComponentRecord;
