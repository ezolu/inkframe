import type { ComponentRecord, Part } from "../../component-record.ts";

const skip: Part = { role: "link", name: "Skip to content" };
const name: Part = { role: "link", name: "Tansy Lane" };
const beds: Part = { role: "link", name: "Beds" };
const settings: Part = { role: "link", name: "Settings" };
const signOut: Part = { role: "button", name: "Sign out" };
const search: Part = { role: "button", name: "Search" };
const add: Part = { role: "button", name: "Add a bed" };

export default {
  showcase: "Application navigation",
  category: "Layout",
  use: "Puts an app's navigation on ink around a sheet that holds the page: a column on a wide screen, a top bar and a dock on a phone.",
  properties: [
    {
      name: "children",
      type: "ReactNode",
      use: "The page. A Container in it keeps its sides clear and its lines readable",
      html: "in main.ink-app-frame-sheet, with an id and tabindex=-1",
    },
    {
      name: "skipLabel",
      type: "string",
      use: "The words of the first link, which goes past the navigation to the page",
      html: "a.ink-app-frame-skip, first of all, whose href is the id of the sheet",
    },
    {
      name: "sidebar",
      type: "ReactNode",
      use: "A Sidebar. It is shown from 768px",
      html: "the sidebar, after the first link",
    },
    {
      name: "topBar",
      type: "ReactNode",
      use: "A TopBar. It is shown below 768px",
      html: "the top bar, before the sheet",
    },
    {
      name: "dock",
      type: "ReactNode",
      use: "A Dock. It is shown below 768px",
      html: "the dock, after the sheet",
    },
    {
      name: "contentId",
      type: "string",
      default: "content",
      use: "The id of the sheet",
      html: "id",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the frame's",
      html: "class, after ink-app-frame",
    },
  ],
  events: [],
  states: [
    { name: "wide", means: "From 768px the column of 264px is beside the sheet" },
    {
      name: "phone",
      size: "phone",
      means: "Below 768px the top bar is over the sheet, and the dock floats at the bottom",
      do: [{ focus: search }],
    },
    {
      name: "skip",
      kind: "focus",
      means: "The keyboard is on the first link, which is not seen before that",
      do: [{ press: "Tab" }],
    },
    {
      name: "skip-phone",
      size: "phone",
      means: "The same on a phone",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Shows the link past the navigation", then: { focus: skip } },
    {
      keys: "Tab",
      after: [{ press: "Tab" }, { press: "Enter" }],
      does: "Goes on in the page, once that link was followed",
      then: { focus: add },
    },
    { keys: "Tab", from: skip, does: "Moves to the navigation", then: { focus: name } },
    { keys: "Tab", from: signOut, does: "Goes from the sidebar to the page", then: { focus: add } },
    {
      keys: "Tab",
      size: "phone",
      from: search,
      does: "Goes from the top bar to the page",
      then: { focus: add },
    },
    {
      keys: "Tab",
      size: "phone",
      from: add,
      does: "Goes from the page to the dock, which is under it",
      then: { focus: beds },
    },
    {
      keys: "Shift+Tab",
      size: "phone",
      from: beds,
      does: "Goes back from the dock to the page",
      then: { focus: add },
    },
    {
      keys: "Tab",
      from: beds,
      does: "Moves along the sections",
      then: { focus: { role: "link", name: "Visits" } },
    },
    {
      keys: "Tab",
      from: settings,
      does: "Moves on to the rest of the sidebar",
      then: { focus: signOut },
    },
  ],
  accessibility: [
    "The first link goes past the navigation. Without it, a person who uses the keyboard goes through every section on every page.",
    "What is on one side of 768px is taken away on the other, from the keyboard and from a screen reader too, so nobody meets a section twice.",
    "The dock is after the page, as it is seen. A page needs one h1, in the sheet, on both sides of 768px.",
    "Someone who zooms in to 200% on a small computer has the phone's layout, so try that with a keyboard too.",
  ],
  recommended: [
    "One frame to a page, as the outermost part of it.",
    "An app with several sections. With two or three, navigation across the top leaves more room.",
    "With base.css, which takes the browser's own margin off the page and puts ink past its ends.",
    "With viewport-fit=cover in the viewport of a page that should go up to the edges of a phone. The frame then keeps clear of the notch and of the line at the bottom.",
  ],
  mistakes: [
    "A page that the dock does not lead to, while the sidebar does. Put it behind a last section named More.",
    "Content with a height of its own that scrolls inside the sheet. The page scrolls, and the frame stays.",
    "A frame inside something with overflow: hidden. The bars cannot stay in view there.",
    "Deciding here which sections a person may see. The app does that, and gives the frame the ones that are left.",
  ],
  examples: {
    example: {
      shows: "One section of an app",
      fillsScreen: true,
      tree: `
- link "Skip to content":
  - /url: "#content"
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
  - button "Sign out"
- main:
  - heading "Beds" [level=1]
  - list:
    - listitem:
      - heading "Tomatoes" [level=2]
      - paragraph: Water them in the evening.
    - listitem:
      - heading "Runner beans" [level=2]
      - paragraph: Ready to pick from July.
    - listitem:
      - heading "Lavender" [level=2]
      - paragraph: Cut it back after it flowers.
    - listitem:
      - heading "Potatoes" [level=2]
      - paragraph: Earth them up twice.
    - listitem:
      - heading "Strawberries" [level=2]
      - paragraph: Under a net until August.
    - listitem:
      - heading "Chard" [level=2]
      - paragraph: Pick the outer leaves first.
  - button "Add a bed"`,
    },
  },
  text: {
    "Skip to content": {
      ar: "انتقل إلى المحتوى",
      ur: "مواد پر جائیں",
      long: {
        en: "Skip the navigation and go to the content",
        ar: "تخط التنقل وانتقل إلى المحتوى",
        ur: "نیویگیشن چھوڑ کر مواد پر جائیں",
      },
    },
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
      long: { en: "Members and friends", ar: "الأعضاء والأصدقاء", ur: "اراکین اور دوست" },
    },
    Settings: { ar: "الإعدادات", ur: "ترتیبات" },
    "Ines Okafor": { ar: "إيناس أوكافور", ur: "اینیس اوکافور" },
    "Sign out": { ar: "تسجيل الخروج", ur: "سائن آؤٹ" },
    Search: { ar: "بحث", ur: "تلاش" },
    Tomatoes: { ar: "طماطم", ur: "ٹماٹر" },
    "Water them in the evening.": { ar: "اسقها في المساء.", ur: "انہیں شام کو پانی دیں۔" },
    "Runner beans": { ar: "فاصولياء متسلقة", ur: "پھلیاں" },
    "Ready to pick from July.": { ar: "جاهزة للقطف من يوليو.", ur: "جولائی سے توڑنے کے لیے تیار۔" },
    Lavender: { ar: "خزامى", ur: "لیونڈر" },
    "Cut it back after it flowers.": {
      ar: "قلمها بعد أن تزهر.",
      ur: "پھول آنے کے بعد اسے چھانٹیں۔",
    },
    Potatoes: { ar: "بطاطس", ur: "آلو" },
    "Earth them up twice.": { ar: "اردم حولها التراب مرتين.", ur: "ان پر دو بار مٹی چڑھائیں۔" },
    Strawberries: { ar: "فراولة", ur: "اسٹرابیری" },
    "Under a net until August.": { ar: "تحت شبكة حتى أغسطس.", ur: "اگست تک جال کے نیچے۔" },
    Chard: { ar: "سلق", ur: "چقندر کے پتے" },
    "Pick the outer leaves first.": {
      ar: "اقطف الأوراق الخارجية أولا.",
      ur: "پہلے باہر کے پتے توڑیں۔",
    },
    "Add a bed": { ar: "أضف حوضا", ur: "کیاری شامل کریں" },
  },
} satisfies ComponentRecord;
