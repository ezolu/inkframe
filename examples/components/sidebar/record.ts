import type { ComponentRecord, Part } from "../../component-record.ts";

const name: Part = { role: "link", name: "Tansy Lane" };
const beds: Part = { role: "link", name: "Beds" };
const visits: Part = { role: "link", name: "Visits" };
const settings: Part = { role: "link", name: "Settings" };
const signOut: Part = { role: "button", name: "Sign out" };

const garden: Part = { role: "button", name: "Willow Court" };
const willow: Part = { role: "menuitem", name: "Willow Court" };
const meadow: Part = { role: "menuitem", name: "North Meadow" };

export default {
  category: "Navigation",
  use: "Leads to the sections of an app from a column of ink, on a wide screen.",
  properties: [
    {
      name: "SidebarNav: grouped",
      type: "boolean",
      default: "false",
      use: "Give it SidebarGroup children instead of a single list of SidebarItem children",
      html: "Put each heading and list directly in nav.ink-sidebar-nav",
    },
    {
      name: "SidebarGroup: heading",
      type: "string",
      use: "Names the list of SidebarItem children",
      html: 'An h2.ink-sidebar-heading with a unique id, followed by a ul role="list" whose aria-labelledby names that id',
    },
    {
      name: "SidebarSwitcher: current",
      type: "string",
      use: "Full name of the open workspace, shortened visually when it needs to fit",
      html: "In div.ink-sidebar-switcher, put the name in a span in the ink-sidebar-item button and in its title. End with the chevrons-up-down icon.",
    },
    {
      name: "SidebarSwitcher: icon",
      type: "ReactNode",
      use: "Optional icon before the name",
      html: "An ink-icon before the span",
    },
    {
      name: "SidebarSwitcher: children",
      type: "ReactNode",
      use: "Menu items with aria-current on the open choice. The app decides what a selection opens.",
      html: 'An ink-menu popover beside the button in ink-sidebar-switcher. Connect them as for Menu and mark one menuitem with aria-current="true". Load the menu script.',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "The app's name, a SidebarNav with a SidebarItem for each section, and then what goes at the bottom",
      html: 'a header element with those in it, where each section is a list item in nav.ink-sidebar-nav > ul, with role="list"',
    },
    {
      name: "SidebarNav: aria-label",
      type: "string",
      use: "What a screen reader calls the sections, such as Main. Or aria-labelledby",
      html: "aria-label",
    },
    {
      name: "SidebarItem: href",
      type: "string",
      use: "Where the section is",
      html: "href, on an a element with the class ink-sidebar-item",
    },
    {
      name: "SidebarItem: current",
      type: "boolean",
      default: "false",
      use: "The page that is open is in this section",
      html: 'aria-current="page"',
    },
    {
      name: "SidebarItem: render",
      type: "ReactElement",
      default: "<a />",
      use: "The link of the app's router. A <button /> for what opens something instead",
      html: "the class, on that element",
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
      use: "Classes of the app's own, which win over the sidebar's",
      html: "class, after ink-sidebar",
    },
  ],
  variables: {
    "--ink-color-scheme-on-ink":
      "The colour scheme of what is on it. base.css sets it in Light, so that a browser that forces dark mode leaves a menu here light",
  },
  events: [
    {
      when: "The switcher opens or closes",
      html: "toggle on the menu",
      react: "onOpenChange(open) on SidebarSwitcher",
    },
    {
      when: "A section is clicked, tapped or followed with a key",
      html: "click",
      react: "onClick",
    },
  ],
  states: [
    {
      name: "switcher",
      example: "grouped",
      means: "The menu shows the full names and marks the current choice",
      do: [{ click: garden }],
    },
    {
      name: "switcher-focus",
      example: "grouped",
      means: "The switcher has keyboard focus",
      do: [{ focus: name }, { press: "Tab" }],
    },
    { name: "rest", means: "The open section has a fill, heavier type and a bar at its start" },
    { name: "hover", means: "The pointer is over another section", do: [{ hover: visits }] },
    {
      name: "focus",
      means: "The keyboard is on a section",
      do: [{ focus: name }, { press: "Tab" }],
    },
    {
      name: "focus-action",
      kind: "focus",
      means: "The keyboard is on a button",
      do: [{ focus: settings }, { press: "Tab" }],
    },
  ],
  keyboard: [
    {
      example: "grouped",
      keys: "Enter",
      from: garden,
      does: "Opens the switcher at the first choice",
      then: {
        focus: willow,
        tree: `
- menu "Willow Court":
  - menuitem "Willow Court"
  - menuitem "North Meadow"
  - menuitem "Mill Pond"`,
      },
    },
    {
      example: "grouped",
      keys: "ArrowDown",
      after: [{ click: garden }],
      does: "Moves to the next garden",
      then: { focus: meadow },
    },
    {
      example: "grouped",
      keys: "Escape",
      after: [{ click: garden }],
      does: "Returns to the switcher",
      then: { focus: garden },
    },
    { keys: "Tab", from: name, does: "Moves to the first section", then: { focus: beds } },
    { keys: "Tab", from: beds, does: "Moves to the next section", then: { focus: visits } },
    {
      keys: "Tab",
      from: settings,
      does: "Moves on to what is under the sections",
      then: { focus: signOut },
    },
    { keys: "Enter", from: visits, does: "Goes to the section", then: { event: "click" } },
  ],
  pointer: [
    {
      example: "grouped",
      click: meadow,
      after: [{ click: garden }],
      does: "Chooses a garden and closes the menu",
      then: { focus: garden },
    },
    { click: visits, does: "Goes to the section", then: { event: "click" } },
  ],
  accessibility: [
    "Use the full name on the switcher and repeat it in the menu. Mark that choice with aria-current so it has a tick and a screen reader announces it.",
    "The sections are links in a list, so a screen reader says how many there are, and Tab goes to each. They are not a menu, and need no arrow keys.",
    "Say which section is the current one. A screen reader says it, and the fill, the type and the bar show it without depending on colour.",
    "The name of the navigation is not seen. Leave the word navigation out, since a screen reader adds it.",
    "An icon beside a name says nothing more, so it is left out.",
  ],
  recommended: [
    "When people work in several places, put the switcher after the app name. Use short headings to group related links.",
    "In an app frame, which puts it beside the content from 768px and shows a top bar and a dock below that.",
    "Sections in the order people need them, the most used first.",
    "A quiet icon button at the bottom, for the person's account or to sign out. It is drawn for the ink.",
  ],
  mistakes: [
    "Two sections that are current at once, or none on a page that belongs to one.",
    "Sections that the person may not open. The app leaves those out: the sidebar shows whatever it is given.",
    "The sidebar as the one way to a page, when the dock of the same app does not lead there.",
  ],
  examples: {
    grouped: {
      shows: "A garden switcher followed by two named groups of sections",
      tree: `
- banner:
  - link "Tansy Lane":
    - /url: "#start"
  - button "Willow Court"
  - navigation "Main":
    - heading "Garden" [level=2]
    - list "Garden":
      - listitem:
        - link "Beds":
          - /url: "#beds"
      - listitem:
        - link "Visits":
          - /url: "#visits"
      - listitem:
        - link "Tasks":
          - /url: "#tasks"
      - listitem:
        - link "Harvest":
          - /url: "#harvest"
      - listitem:
        - link "Journal":
          - /url: "#journal"
    - heading "Community" [level=2]
    - list "Community":
      - listitem:
        - link "Members":
          - /url: "#members"
      - listitem:
        - link "Settings":
          - /url: "#settings"`,
    },
    example: {
      shows: "An app's name, four sections and its person",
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
        - link "Visits":
          - /url: "#visits"
      - listitem:
        - link "Members":
          - /url: "#members"
      - listitem:
        - link "Settings":
          - /url: "#settings"
  - text: Ines Okafor
  - button "Sign out"`,
    },
  },
  text: {
    Garden: { ar: "الحديقة", ur: "باغ" },
    Community: { ar: "المجتمع", ur: "برادری" },
    Tasks: { ar: "المهام", ur: "کام" },
    Harvest: { ar: "الحصاد", ur: "فصل" },
    Journal: { ar: "اليوميات", ur: "روزنامچہ" },
    "Willow Court": {
      ar: "حديقة الصفصاف",
      ur: "بید کا باغ",
      long: {
        en: "Willow Court Community Garden and Orchard",
        ar: "حديقة وبستان الصفصاف التعاونية للأحياء المجاورة",
        ur: "بید کا مشترکہ باغ اور پھلوں کا باغیچہ",
      },
    },
    "North Meadow": { ar: "المرج الشمالي", ur: "شمالی میدان" },
    "Mill Pond": { ar: "بركة الطاحونة", ur: "چکی کا تالاب" },
    "Tansy Lane": {
      ar: "تانسي لين",
      ur: "ٹینزی لین",
      long: {
        en: "Tansy Lane Community Garden and Seed Library",
        ar: "حديقة تانسي لين المجتمعية ومكتبة البذور",
        ur: "ٹینزی لین کمیونٹی گارڈن اور بیجوں کی لائبریری",
      },
    },
    Main: { ar: "الرئيسية", ur: "مرکزی" },
    Beds: { ar: "الأحواض", ur: "کیاریاں" },
    Visits: { ar: "الزيارات", ur: "دورے" },
    Members: {
      ar: "الأعضاء",
      ur: "اراکین",
      long: {
        en: "Members, volunteers and friends of the garden",
        ar: "الأعضاء والمتطوعون وأصدقاء الحديقة",
        ur: "باغ کے اراکین، رضاکار اور دوست",
      },
    },
    Settings: { ar: "الإعدادات", ur: "ترتیبات" },
    "Ines Okafor": {
      ar: "إيناس أوكافور",
      ur: "اینیس اوکافور",
      long: {
        en: "Ines Okafor-Lindqvist of the seed library",
        ar: "إيناس أوكافور ليندكفيست من مكتبة البذور",
        ur: "بیجوں کی لائبریری کی اینیس اوکافور لنڈکوسٹ",
      },
    },
    "Sign out": { ar: "تسجيل الخروج", ur: "سائن آؤٹ" },
  },
} satisfies ComponentRecord;
