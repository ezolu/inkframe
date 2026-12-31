import type { ComponentRecord, Part } from "../../component-record.ts";

const beds: Part = { role: "link", name: "Beds" };
const visits: Part = { role: "link", name: "Visits" };
const more: Part = { role: "button", name: "More" };
const seeds: Part = { role: "menuitem", name: "Seeds" };

const garden: Part = { role: "button", name: "Willow Court" };
const willow: Part = { role: "menuitem", name: "Willow Court" };
const close: Part = { role: "button", name: "Close" };
const sheet = { example: "sheet", size: "phone" } as const;
const opened = [{ click: more }];

export default {
  category: "Navigation",
  use: "Leads to the main sections of an app from a bar that floats at the bottom of a phone.",
  properties: [
    {
      name: "DockMore: label",
      type: "string",
      use: "Name under the last icon and title of the bottom sheet",
      html: 'A button.ink-dock-item with aria-haspopup="dialog" and data-ink-opens naming the dialog. Repeat its label in the dialog heading.',
    },
    {
      name: "DockMore: closeLabel",
      type: "string",
      use: "Name of the close button",
      html: "aria-label on the dialog close button",
    },
    {
      name: "DockMore: current",
      type: "boolean",
      default: "false",
      use: "The open page is one of the sections in the sheet",
      html: 'aria-current="true" on the More button',
    },
    {
      name: "DockMore: children",
      type: "ReactNode",
      use: "The switcher and remaining sidebar sections",
      html: 'Inside the last li, use a dialog.ink-dialog.ink-dock-more with data-placement="bottom". Put div.ink-sidebar in its body. Load the dialog script and the menu script for a switcher.',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "Three to five of DockItem, each an icon and a name",
      html: 'a list item for each, in the ul of a nav element, with role="list"',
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
      name: "DockItem: current",
      type: "boolean",
      default: "false",
      use: "The page that is open is in this section",
      html: 'aria-current="page"',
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
    {
      ...sheet,
      name: "sheet",
      means: "More shows the switcher and the remaining groups in a bottom sheet",
      do: opened,
    },
    { name: "rest", means: "The open section has a fill, heavier type and a bar above it" },
    { name: "hover", means: "The pointer is over another section", do: [{ hover: visits }] },
    { name: "focus", means: "The keyboard is on a section", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    {
      ...sheet,
      keys: "Enter",
      from: more,
      does: "Moves focus into the sheet",
      then: {
        focus: close,
        tree: `
- dialog "More":
  - heading "More" [level=2]
  - button "Close"
  - button "Willow Court"
  - navigation "More":
    - heading "Garden" [level=2]
    - list "Garden":
      - listitem:
        - link "Harvest"
      - listitem:
        - link "Journal"
    - heading "Community" [level=2]
    - list "Community":
      - listitem:
        - link "Members"
      - listitem:
        - link "Settings"`,
      },
    },
    {
      ...sheet,
      keys: "Tab",
      after: opened,
      does: "Reaches the switcher after Close",
      then: { focus: garden },
    },
    {
      ...sheet,
      keys: "ArrowDown",
      after: opened,
      from: garden,
      does: "Opens the garden menu inside the sheet",
      then: { focus: willow },
    },
    {
      ...sheet,
      keys: "Escape",
      after: [...opened, { click: garden }],
      does: "Closes only the menu and returns to the switcher",
      then: { focus: garden },
    },
    {
      ...sheet,
      keys: "Escape",
      after: opened,
      from: garden,
      does: "Closes the sheet and returns to More",
      then: { focus: more, event: "close" },
    },
    { keys: "Tab", does: "Moves to the first section", then: { focus: beds } },
    { keys: "Tab", from: beds, does: "Moves to the next section", then: { focus: visits } },
    { keys: "Enter", from: visits, does: "Goes to the section", then: { event: "click" } },
    {
      example: "more",
      keys: "Enter",
      from: more,
      does: "Opens the menu of the other sections, at its first",
      then: {
        focus: seeds,
        tree: `
- button "More" [expanded]
- menu "More":
  - menuitem "Seeds"
  - menuitem "Tools"
  - menuitem "Settings"`,
      },
    },
  ],
  pointer: [
    {
      ...sheet,
      click: { role: "link", name: "Journal" },
      after: opened,
      does: "Follows a section and closes the sheet even on the same page",
      then: { event: "close" },
    },
    {
      ...sheet,
      click: close,
      after: opened,
      does: "Closes the bottom sheet and returns to More",
      then: { focus: more },
    },
    { click: visits, does: "Goes to the section", then: { event: "click" } },
    {
      example: "more",
      click: more,
      does: "Opens the menu of the other sections, above it where there is no room below",
      then: { tree: `- button "More" [expanded]` },
    },
  ],
  accessibility: [
    "Every icon has its name under it, since an icon alone is a guess.",
    "Say which section is the current one. A screen reader says it, and the fill, the type and the bar show it without depending on colour.",
    "Give it the same name as the navigation of the sidebar. Only one of the two is there at a time.",
  ],
  recommended: [
    "For grouped sections or a switcher, use DockMore as the last item. Keep the sidebar order, omitting links already in the dock and groups left empty.",
    "In an app frame, where it is there below 768px, after the content and clear of its last line.",
    "Names of one short word. A longer one takes a second line.",
    "With more than five sections, the four most used and then More, a button that opens a menu of links to the others.",
  ],
  mistakes: [
    "An action, such as sending or deleting. The dock goes to places.",
    "Fixed to the screen by the app's own styles. It then covers the end of the page, which the app frame keeps clear.",
  ],
  examples: {
    sheet: {
      shows: "Three frequent sections, then More with the rest of the grouped sidebar",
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
      - link "Tasks":
        - /url: "#tasks"
    - listitem:
      - button "More"`,
    },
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
    more: {
      shows: "Three sections, then More, whose menu leads to the others",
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
      - button "More"`,
    },
  },
  text: {
    Close: { ar: "إغلاق", ur: "بند کریں" },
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
    More: { ar: "المزيد", ur: "مزید" },
    Seeds: { ar: "البذور", ur: "بیج" },
    Tools: { ar: "الأدوات", ur: "اوزار" },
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
