import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Feedback",
  use: "Takes the place of a list with nothing in it, says why, and offers what to do next.",
  properties: [
    {
      name: "kind",
      type: '"empty" | "no-results"',
      default: '"empty"',
      use: "Nothing is there yet, or nothing matches the search and the filters. Each has its own icon",
      html: "data-kind, and the icon",
    },
    {
      name: "title",
      type: "ReactNode",
      use: "What is the matter, short",
      html: "an h2 with class ink-heading",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "Why, and what would change it",
      html: "a p with class ink-text",
    },
    {
      name: "action",
      type: "ReactNode",
      use: "The next step, such as a button or a short Form",
      html: "inside ink-empty-state-actions",
    },
    {
      name: "level",
      type: "2 | 3 | 4",
      default: "2",
      use: "Its heading's level",
      html: "h2, h3 or h4",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "Nothing there yet, with a way to add the first" },
    {
      name: "no-results",
      example: "no-results",
      means: "Nothing matches, with a way back to every record",
    },
    {
      name: "form",
      example: "form",
      means: "A short form starts at the writing edge and grows to 24rem",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      example: "form",
      does: "Reaches the email field before the submit button",
      then: { focus: { role: "textbox", name: "Email address" } },
    },
    {
      keys: "Tab",
      does: "Moves to its action",
      then: { focus: { role: "button", name: "Add a member" } },
    },
  ],
  accessibility: [
    "Give each field a visible label. Put the short form directly in the action slot so labels follow the writing direction.",
    "Its heading says what is the matter, so a screen reader finds it among the page's headings.",
    "When it takes the place of results, say so with announce() and leave the focus where it was.",
  ],
  recommended: [
    "An action that changes what is shown: Add a member when there are none, Clear filters when none match.",
  ],
  mistakes: [
    "An empty table with its headings alone. Say why it is empty.",
    "No results shown as an error. Nothing went wrong: the filters are too narrow.",
  ],
  examples: {
    example: {
      shows: "A list with no members yet",
      tree: `
- heading "No members yet" [level=2]
- paragraph: Members you add appear here.
- button "Add a member"`,
    },
    "no-results": {
      shows: "A search that matches nobody",
      tree: `
- heading "No members match" [level=2]
- paragraph: Try another name, or clear the filters.
- button "Clear filters"`,
    },
    form: {
      shows: "Invite the first member by email",
      tree: `
- heading "No members yet" [level=2]
- paragraph: Members you add appear here.
- group:
  - text: Email address
  - textbox "Email address" [required]
  - button "Send invitation"`,
    },
  },
  text: {
    "Email address": { ar: "البريد الإلكتروني", ur: "ای میل پتہ" },
    "Send invitation": { ar: "إرسال الدعوة", ur: "دعوت بھیجیں" },
    "No members yet": { ar: "لا أعضاء بعد", ur: "ابھی کوئی رکن نہیں" },
    "Members you add appear here.": {
      ar: "يظهر هنا الأعضاء الذين تضيفهم.",
      ur: "جو اراکین آپ شامل کریں گے وہ یہاں نظر آئیں گے۔",
      long: {
        en: "Members you add, or who join from the garden's page, appear here with what they have paid.",
        ar: "يظهر هنا الأعضاء الذين تضيفهم أو الذين ينضمون من صفحة الحديقة، مع ما دفعوه.",
        ur: "جو اراکین آپ شامل کریں یا جو باغ کے صفحے سے شامل ہوں، وہ اپنی ادائیگی کے ساتھ یہاں نظر آئیں گے۔",
      },
    },
    "Add a member": { ar: "أضف عضوًا", ur: "رکن شامل کریں" },
    "No members match": { ar: "لا يطابق أي عضو", ur: "کوئی رکن مطابقت نہیں رکھتا" },
    "Try another name, or clear the filters.": {
      ar: "جرّب اسمًا آخر، أو امسح عوامل التصفية.",
      ur: "کوئی اور نام آزمائیں، یا فلٹر صاف کریں۔",
    },
    "Clear filters": { ar: "امسح عوامل التصفية", ur: "فلٹر صاف کریں" },
  },
} satisfies ComponentRecord;
