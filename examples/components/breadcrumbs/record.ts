import type { ComponentRecord, Part } from "../../component-record.ts";

const garden: Part = { role: "link", name: "Garden" };
const beds: Part = { role: "link", name: "Beds" };

export default {
  category: "Navigation",
  use: "Says where a page is in the app, and leads back to each page above it.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "Of Breadcrumbs: what they are, in the page's language. It has to have this, or aria-labelledby with the id of a text that says it",
      html: "aria-label, on the nav",
    },
    {
      name: "href",
      type: "string",
      use: "Of Breadcrumb: the page it leads to",
      html: "href",
    },
    {
      name: "current",
      type: "boolean",
      default: "false",
      use: "Of Breadcrumb: it is the page that is open",
      html: 'aria-current="page"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<a />",
      use: "Of Breadcrumb: the link of the app's router, such as <RouterLink to='/beds' />, which then says where it goes",
    },
    {
      name: "className",
      type: "string",
      use: "Of each part: classes of the app's own, which win over the component's",
      html: "class, after ink-breadcrumbs or ink-breadcrumb",
    },
  ],
  events: [
    {
      when: "A page is clicked, tapped or followed with a key",
      html: "click",
      react: "onClick of the Breadcrumb",
    },
  ],
  states: [
    { name: "rest", means: "The page that is open is darker than the ones above it" },
    { name: "hover", means: "The pointer is over a page", do: [{ hover: beds }] },
    { name: "focus", means: "The keyboard is on a page", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the first page", then: { focus: garden } },
    { keys: "Tab", from: garden, does: "Moves to the next page", then: { focus: beds } },
    { keys: "Enter", from: beds, does: "Goes to that page", then: { event: "click" } },
  ],
  pointer: [{ click: beds, does: "Goes to that page", then: { event: "click" } }],
  accessibility: [
    "A screen reader says its name, how many pages there are, and which one is open.",
    "The signs between the pages are left out when it is read. They point to the left in Arabic and Urdu.",
    "It does not stand in for the page's heading, which says the name of the page again.",
  ],
  recommended: [
    "Above the heading of a page that is two or more steps from the start.",
    "The names that the pages have in their own headings. A long one goes on in the next line.",
  ],
  mistakes: [
    "The pages that a person came through. It shows where the page is, whichever way led there.",
    "The steps of a task, such as a checkout. A step that is done is not a page above this one.",
    "The only way to move around the app.",
  ],
  examples: {
    example: {
      shows: "A page three steps from the start",
      tree: `
- navigation "Breadcrumbs":
  - list:
    - listitem:
      - link "Garden":
        - /url: "#garden"
    - listitem:
      - link "Beds":
        - /url: "#beds"
    - listitem:
      - link "Bed 12":
        - /url: "#bed-12"
    - listitem:
      - link "Harvest":
        - /url: "#harvest"`,
    },
  },
  text: {
    Breadcrumbs: { ar: "مسار الصفحة", ur: "صفحے کا راستہ" },
    Garden: { ar: "الحديقة", ur: "باغ" },
    Beds: { ar: "الأحواض", ur: "کیاریاں" },
    "Bed 12": {
      ar: "الحوض 12",
      ur: "کیاری 12",
      long: {
        en: "Bed 12, beside the old greenhouse and the water butt",
        ar: "الحوض 12، بجانب البيت الزجاجي القديم وبرميل الماء",
        ur: "کیاری 12، پرانے گرین ہاؤس اور پانی کے ڈرم کے ساتھ",
      },
    },
    Harvest: { ar: "الحصاد", ur: "فصل کی کٹائی" },
  },
} satisfies ComponentRecord;
