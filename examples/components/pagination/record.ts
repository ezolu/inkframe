import type { ComponentRecord, Part } from "../../component-record.ts";

const previous: Part = { role: "link", name: "Previous" };
const next: Part = { role: "link", name: "Next" };
const first: Part = { role: "link", name: "Page 1" };
const open: Part = { role: "link", name: "Page 6 of 12" };

export default {
  category: "Navigation",
  use: "Moves through a list that is too long for one page.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "What is divided into pages, in the page's language. It has to have this, or aria-labelledby with the id of a text that says it",
      html: "aria-label, on the nav",
    },
    {
      name: "page",
      type: "number",
      use: "The page that is open. The first is 1",
      html: 'aria-current="page" on its link, whose aria-label also says how many there are. The number is in a span',
    },
    {
      name: "pages",
      type: "number",
      use: "How many there are",
      html: "The first page, the last, the open one and its neighbours. An li with aria-hidden and … stands for those between",
    },
    {
      name: "link",
      type: "(page: number) => string | ReactElement",
      use: "The address of a page, or the link to it of the app's router, such as <RouterLink to='/beds?page=2' />",
      html: "href",
    },
    {
      name: "labels",
      type: "PaginationLabels",
      default: "in English",
      use: "The words, in the page's language: previous, next, page and current",
      html: 'The text of the links with rel="prev" and rel="next", and the aria-label of each page',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-pagination",
    },
  ],
  events: [
    { when: "A page is clicked, tapped or followed with a key", html: "click", react: "onClick" },
  ],
  states: [
    { name: "rest", means: "A page in the middle is open" },
    { name: "hover", means: "The pointer is over a page", do: [{ hover: first }] },
    {
      name: "focus",
      means: "The keyboard is on the page that is open",
      do: [{ focus: open }, { press: "Shift" }],
    },
    {
      name: "first",
      example: "first",
      means: "The first page is open, so there is none before it",
    },
    {
      name: "phone-focus",
      size: "phone",
      means: "On a phone, with the keyboard on the link to the page before",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the page before", then: { focus: previous } },
    { keys: "Tab", from: previous, does: "Moves to the first page", then: { focus: first } },
    { keys: "Enter", from: first, does: "Goes to that page", then: { event: "click" } },
    {
      keys: "Tab",
      size: "phone",
      from: previous,
      does: "On a phone, moves to the page that is open",
      then: { focus: open },
    },
    {
      keys: "Tab",
      size: "phone",
      from: open,
      does: "On a phone, moves to the page after",
      then: { focus: next },
    },
  ],
  pointer: [{ click: next, does: "Goes to the page after", then: { event: "click" } }],
  accessibility: [
    "A number alone says little, so a screen reader hears “Page 7”, and of the open page how many there are.",
    "The page before is where the line starts, on the right in Arabic and Urdu, and the arrows turn round with it.",
    "After a page is loaded in place, without a new address, move the focus to the top of the list.",
  ],
  recommended: [
    "Under a list of more than about 25 things. It needs a width of its own, and changes by the room it has.",
    "Also in the app's address, so that a page can be reloaded, shared and gone back to.",
  ],
  mistakes: [
    "The steps of a form. Those have to be done in order.",
    "A list of one page. Leave the pagination out.",
    "Numbers where nobody knows how many pages there are. The links with rel=prev and rel=next alone will do.",
  ],
  examples: {
    example: {
      shows: "The sixth page of twelve",
      tree: `
- navigation "Pages":
  - list:
    - listitem:
      - link "Previous":
        - /url: "#page-5"
    - listitem:
      - link "Page 1":
        - /url: "#page-1"
        - text: "1"
    - listitem:
      - link "Page 5":
        - /url: "#page-5"
        - text: "5"
    - listitem:
      - link "Page 6 of 12":
        - /url: "#page-6"
        - text: "6"
    - listitem:
      - link "Page 7":
        - /url: "#page-7"
        - text: "7"
    - listitem:
      - link "Page 12":
        - /url: "#page-12"
        - text: "12"
    - listitem:
      - link "Next":
        - /url: "#page-7"`,
    },
    first: {
      shows: "The first page of a short list",
      tree: `
- navigation "Pages":
  - list:
    - listitem:
      - link "Page 1 of 3":
        - /url: "#page-1"
        - text: "1"
    - listitem:
      - link "Page 2":
        - /url: "#page-2"
        - text: "2"
    - listitem:
      - link "Page 3":
        - /url: "#page-3"
        - text: "3"
    - listitem:
      - link "Next":
        - /url: "#page-2"`,
    },
  },
  text: {
    Pages: { ar: "الصفحات", ur: "صفحات" },
    Previous: {
      ar: "السابق",
      ur: "پچھلا",
      long: {
        en: "Go to the previous page",
        ar: "الانتقال إلى الصفحة السابقة",
        ur: "پچھلے صفحے پر جائیں",
      },
    },
    Next: {
      ar: "التالي",
      ur: "اگلا",
      long: {
        en: "Go to the next page",
        ar: "الانتقال إلى الصفحة التالية",
        ur: "اگلے صفحے پر جائیں",
      },
    },
    "Page 1": { ar: "الصفحة 1", ur: "صفحہ 1" },
    "Page 2": { ar: "الصفحة 2", ur: "صفحہ 2" },
    "Page 3": { ar: "الصفحة 3", ur: "صفحہ 3" },
    "Page 5": { ar: "الصفحة 5", ur: "صفحہ 5" },
    "Page 7": { ar: "الصفحة 7", ur: "صفحہ 7" },
    "Page 12": { ar: "الصفحة 12", ur: "صفحہ 12" },
    "Page 6 of 12": { ar: "الصفحة 6 من 12", ur: "12 میں سے صفحہ 6" },
    "Page 1 of 3": { ar: "الصفحة 1 من 3", ur: "3 میں سے صفحہ 1" },
  },
} satisfies ComponentRecord;
