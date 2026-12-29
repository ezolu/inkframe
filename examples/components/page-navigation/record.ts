import type { ComponentRecord, Part } from "../../component-record.ts";

const overview: Part = { role: "link", name: "Overview" };
const gardeners: Part = { role: "link", name: "Gardeners" };
const tasks: Part = { role: "link", name: "Tasks" };

export default {
  category: "Navigation",
  use: "Links the pages about one thing, such as a garden bed. The open page has a line under its name.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "On PageNavigation, name the thing these pages describe in the reader's language. Alternatively, point aria-labelledby at its heading",
      html: "aria-label or aria-labelledby on the nav",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "Give PageNavigation two to six PageNavigationLinks. Each takes a translated name with an optional decorative Icon before it",
      html: "A list with one link per item. Put an optional aria-hidden SVG before the text",
    },
    {
      name: "href",
      type: "string",
      use: "The page a PageNavigationLink leads to",
      html: "href on the anchor",
    },
    {
      name: "current",
      type: "boolean",
      default: "false",
      use: "Set on exactly one PageNavigationLink, the one for the open page",
      html: 'aria-current="page" on the anchor',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<a />",
      use: "A router link that renders an anchor and supplies its destination",
    },
    {
      name: "className",
      type: "string",
      use: "Extra classes on the navigation or a link",
      html: "class after ink-page-navigation or ink-page-navigation-link",
    },
  ],
  events: [
    {
      when: "A reader clicks, taps or follows a link with Enter",
      html: "click",
      react: "onClick on PageNavigationLink",
    },
  ],
  states: [
    { name: "rest", means: "The open page has heavier text and an underline" },
    { name: "hover", means: "The pointer is over another page", do: [{ hover: overview }] },
    { name: "active", means: "A link is pressed", do: [{ hold: overview }] },
    {
      name: "focus",
      means: "The open page also has keyboard focus",
      do: [{ focus: gardeners }, { press: "Shift" }],
    },
    { name: "pair", example: "pair", means: "Two pages with text alone" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the first page link", then: { focus: overview } },
    {
      keys: "Tab",
      from: tasks,
      does: "Moves to the next link, including the open page",
      then: { focus: gardeners },
    },
    {
      keys: "Shift+Tab",
      from: gardeners,
      does: "Moves to the previous link",
      then: { focus: tasks },
    },
    { keys: "Enter", from: overview, does: "Follows the link", then: { event: "click" } },
  ],
  pointer: [{ click: overview, does: "Follows the link", then: { event: "click" } }],
  accessibility: [
    "Give each navigation on the page a distinct name. Keep the links in the same order on every page.",
    "Keep the current page a link so readers can open it in another tab. The app marks it when the URL changes.",
    "Let long names wrap. The keyboard follows the list across rows in reading order.",
  ],
  recommended: ["Use separate URLs for pages that readers can bookmark or return to with Back."],
  mistakes: [
    "Switching panels on one page. Use Tabs for that.",
    "Listing the main sections of an app. Use TopNavigation.",
    "Showing the path to an ancestor. Use Breadcrumbs.",
  ],
  examples: {
    example: {
      shows: "Six pages of one bed, each with an icon",
      tree: `
- navigation "Bed 12":
  - list:
    - listitem:
      - link "Overview":
        - /url: "#overview"
    - listitem:
      - link "Planting":
        - /url: "#planting"
    - listitem:
      - link "Watering":
        - /url: "#watering"
    - listitem:
      - link "Notes":
        - /url: "#notes"
    - listitem:
      - link "Tasks":
        - /url: "#tasks"
    - listitem:
      - link "Gardeners":
        - /url: "#gardeners"`,
    },
    pair: {
      shows: "Two pages without icons",
      tree: `
- navigation "Bed 12":
  - list:
    - listitem:
      - link "Overview":
        - /url: "#overview"
    - listitem:
      - link "Gardeners":
        - /url: "#gardeners"`,
    },
  },
  text: {
    "Bed 12": { ar: "الحوض ١٢", ur: "کیاری ۱۲" },
    Overview: { ar: "نظرة عامة", ur: "جائزہ" },
    Planting: {
      ar: "الزراعة",
      ur: "کاشت",
      long: {
        en: "Planting calendar for the coming growing season",
        ar: "تقويم الزراعة لموسم النمو القادم",
        ur: "اگلے موسم کی کاشت کا کیلنڈر",
      },
    },
    Watering: { ar: "الري", ur: "آب پاشی" },
    Notes: { ar: "ملاحظات", ur: "نوٹس" },
    Tasks: { ar: "المهام", ur: "کام" },
    Gardeners: {
      ar: "البستانيون",
      ur: "مالی",
      long: {
        en: "Gardeners looking after this bed",
        ar: "البستانيون الذين يعتنون بهذا الحوض",
        ur: "اس کیاری کی دیکھ بھال کرنے والے مالی",
      },
    },
  },
} satisfies ComponentRecord;
