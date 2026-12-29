import type { ComponentRecord, Part } from "../../component-record.ts";

const about: Part = { role: "tab", name: "About" };
const planting: Part = { role: "tab", name: "Planting" };
const notes: Part = { role: "tab", name: "Notes" };

const shows = (name: string, text: string) => `
- tablist "Bed 12":
  - tab "${name}" [selected]
- tabpanel "${name}":
  - paragraph: ${text}`;

export default {
  category: "Navigation",
  featured: 6,
  use: "Shows the parts of one thing one at a time, and lets a person move between them without leaving the page.",
  properties: [
    {
      name: "value",
      type: "string",
      use: "Of Tabs: the tab that is shown, where the app keeps it, with onValueChange to change it. Tabs has to have this or defaultValue",
    },
    {
      name: "defaultValue",
      type: "string",
      use: "Of Tabs: the tab that is shown at the start, where the app does not keep it. A page that a server draws then has the right panel at once",
      html: "The part that the page's address names, as in /beds/12#notes, or the first",
    },
    {
      name: "aria-label",
      type: "string",
      use: "Of TabList: what the tabs are parts of, in the page's language. It has to have this, or aria-labelledby with the id of a text that says it",
      html: 'aria-label, with role="group", on ink-tab-list',
    },
    {
      name: "value",
      type: "string",
      use: "Of Tab and TabPanel: the same on both, which is what joins them",
      html: "href of the ink-tab, and id of the ink-tab-panel",
    },
    {
      name: "keepMounted",
      type: "boolean",
      default: "false",
      use: "Of TabPanel: it stays in the page while another is shown, so that what was typed in it is kept",
      html: "Always so",
    },
    {
      name: "className",
      type: "string",
      use: "Of each part: classes of the app's own, which win over the component's",
      html: "class, after ink-tabs, ink-tab-list, ink-tab or ink-tab-panel",
    },
  ],
  events: [
    {
      when: "Another tab is brought forward",
      react: "onValueChange, with the tab's value",
    },
  ],
  states: [
    { name: "rest", means: "The first tab is shown" },
    { name: "hover", means: "The pointer is over another tab", do: [{ hover: planting }] },
    { name: "focus", means: "The keyboard is on the tab that is shown", do: [{ press: "Tab" }] },
    { name: "selected", means: "Another tab is shown", do: [{ press: "Tab" }, { press: "End" }] },
    {
      name: "panel-focus",
      means: "The keyboard is on the panel",
      do: [{ press: "Tab" }, { press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the tab that is shown", then: { focus: about } },
    {
      keys: "Tab",
      from: about,
      does: "Moves past the other tabs, to the panel",
      then: { focus: { role: "tabpanel", name: "About" } },
    },
    {
      keys: "ArrowRight",
      from: about,
      does: "Shows the next tab, which is the other arrow in Arabic and Urdu",
      then: {
        focus: planting,
        tree: shows("Planting", "Beans in May, and leeks once those are done."),
      },
    },
    {
      keys: "ArrowLeft",
      from: about,
      does: "Shows the one before, and from the first the last",
      then: { focus: notes },
    },
    {
      keys: "ArrowRight",
      after: [{ click: notes }],
      from: notes,
      does: "Shows the first again after the last",
      then: { focus: about },
    },
    { keys: "End", from: about, does: "Shows the last", then: { focus: notes } },
    {
      keys: "Home",
      after: [{ click: notes }],
      from: notes,
      does: "Shows the first",
      then: { focus: about },
    },
  ],
  pointer: [
    {
      click: planting,
      does: "Shows that tab",
      then: { tree: shows("Planting", "Beans in May, and leeks once those are done.") },
    },
  ],
  accessibility: [
    "The tabs are one stop of the Tab key, and the arrow keys go through them. A panel is a stop of its own, so that it can be scrolled.",
    "In HTML the tabs are links until the script has run. Without it every panel is in the page, so begin each with words that say what it is about.",
    "Keep the labels to a word or two. A longer one takes two lines, and the tabs scroll sideways where they do not fit.",
  ],
  recommended: [
    "Parts of one thing that a person looks at one at a time, such as a member's details, orders and notes.",
    "Two to six tabs, the one that is needed most first.",
  ],
  mistakes: [
    "Tabs that lead to separate URLs. Use PageNavigation for those pages.",
    "Steps that have to be done in order, or parts that a person has to compare. Put them under each other.",
    "One form over several panels without keepMounted on each TabPanel in React. What is not in the page is not sent.",
    "A panel that takes long to load. The arrow keys show every tab on their way.",
  ],
  examples: {
    example: {
      shows: "Four parts of one bed in a garden",
      tree: `
- tablist "Bed 12":
  - tab "About" [selected]
  - tab "Planting"
  - tab "Watering"
  - tab "Notes"
- tabpanel "About":
  - paragraph: Four metres by one, in the sun from noon.`,
    },
    form: {
      shows:
        "One form over two panels. Sent with a field wrong in a panel that is not shown, it shows that panel and goes to the field",
      tree: `
- tablist "Bed 12":
  - tab "About" [selected]
  - tab "Watering"
- tabpanel "About":
  - text: Bed name
  - textbox "Bed name" [required]: Bed 12
- button "Save"`,
    },
  },
  text: {
    "Bed 12": { ar: "الحوض 12", ur: "کیاری 12" },
    About: {
      ar: "نبذة",
      ur: "تعارف",
      long: {
        en: "About this bed and its soil",
        ar: "نبذة عن هذا الحوض وتربته",
        ur: "اس کیاری اور اس کی مٹی کا تعارف",
      },
    },
    Planting: {
      ar: "الزراعة",
      ur: "کاشت",
      long: {
        en: "Planting through the whole year",
        ar: "الزراعة على مدار العام كله",
        ur: "پورے سال کی کاشت",
      },
    },
    Watering: { ar: "الري", ur: "آبپاشی" },
    Notes: { ar: "ملاحظات", ur: "نوٹس" },
    "Four metres by one, in the sun from noon.": {
      ar: "أربعة أمتار في متر، تحت الشمس من الظهر.",
      ur: "چار میٹر لمبی اور ایک میٹر چوڑی، دوپہر سے دھوپ میں۔",
    },
    "Beans in May, and leeks once those are done.": {
      ar: "الفاصوليا في مايو، ثم الكراث بعد انتهائها.",
      ur: "مئی میں پھلیاں، اور ان کے بعد گندنا۔",
    },
    "Every second evening, at the roots.": {
      ar: "كل مساءين، عند الجذور.",
      ur: "ہر دوسری شام، جڑوں کے پاس۔",
    },
    "The far corner stays wet.": {
      ar: "تبقى الزاوية البعيدة رطبة.",
      ur: "دور والا کونا گیلا رہتا ہے۔",
    },
    "Bed name": { ar: "اسم الحوض", ur: "کیاری کا نام" },
    "Litres each evening": { ar: "اللترات كل مساء", ur: "ہر شام کتنے لیٹر" },
    "Say how many litres": { ar: "اذكر عدد اللترات", ur: "بتائیں کتنے لیٹر" },
    Save: { ar: "حفظ", ur: "محفوظ کریں" },
    "Plan a drain": { ar: "التخطيط لمصرف", ur: "نکاسی کا منصوبہ بنائیں" },
  },
} satisfies ComponentRecord;
