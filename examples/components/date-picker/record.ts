import type { ComponentRecord, Part } from "../../component-record.ts";

const field: Part = { role: "textbox", name: "Delivery date" };
const choose: Part = { role: "button", name: "Choose a date" };
const day = (name: string): Part => ({ role: "button", name });
const chosen = day("Monday, April 14, 2031");

export default {
  category: "Forms",
  use: "Takes one date, which a person types in their own language or picks from a calendar.",
  properties: [
    {
      name: "defaultValue",
      type: "string",
      use: "The date at first, written as it is sent: 2031-04-14",
      html: 'value="2031-04-14" on the input, whose type="date" works without the script',
    },
    {
      name: "value",
      type: "string",
      use: 'The date, set by the app, as it is sent. "" clears it',
    },
    {
      name: "min",
      type: "string",
      use: "The earliest date that can be chosen, as it is sent",
      html: 'min="2031-03-01"',
    },
    {
      name: "max",
      type: "string",
      use: "The latest date that can be chosen, as it is sent",
      html: 'max="2031-06-30"',
    },
    {
      name: "unavailable",
      type: "string[]",
      use: "Dates between them that cannot be chosen, as they are sent",
      html: 'data-unavailable-dates="2031-04-18 2031-04-21" on the ink-date-picker',
    },
    {
      name: "messages",
      type: "{ badInput?, rangeUnderflow?, rangeOverflow?, unavailable?: string }",
      use: "What to say when the date is no date, too early, too late or not offered. Left out, InkFrame's English",
      html: "data-bad-input, data-range-underflow, data-range-overflow and data-unavailable on the input",
    },
    {
      name: "calendarLabel",
      type: "string",
      default: '"Choose a date"',
      use: "The name of the button that opens the calendar",
      html: "aria-label on the button, which is hidden until the script shows it",
    },
    {
      name: "previousMonthLabel",
      type: "string",
      default: '"Previous month"',
      use: "The name of the calendar's button that goes back a month",
      html: "data-previous-month on the ink-date-picker",
    },
    {
      name: "nextMonthLabel",
      type: "string",
      default: '"Next month"',
      use: "The name of the button that goes on a month",
      html: "data-next-month on the ink-date-picker",
    },
    {
      name: "name",
      type: "string",
      use: "The name it is sent with. It always sends 2031-04-14, whatever the language shows",
      html: "name on the input",
    },
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "The height of the input and its button",
      html: 'data-size="comfortable" on the input and the button',
    },
  ],
  events: [
    {
      when: "A date is typed and left, or picked from the calendar",
      html: "change on the input. The date as it is sent is the value of the hidden input of the same name",
      react: 'onValueChange(value), with "" while there is no date that can be sent',
    },
  ],
  states: [
    { name: "rest", means: "The date as the page's language writes it, and the calendar's button" },
    { name: "open", means: "The calendar, on the chosen date", do: [{ click: choose }] },
    {
      name: "invalid",
      means: "A date that is not offered, and what is wrong with it",
      do: [{ fill: field, with: "04/18/2031" }, { press: "Tab" }],
    },
    {
      name: "focus",
      means: "The keyboard is on the calendar's button",
      do: [{ focus: { role: "button", name: "Choose a date" } }],
    },
    {
      name: "hover",
      means: "The pointer is over the calendar's button",
      do: [{ hover: { role: "button", name: "Choose a date" } }],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      from: choose,
      does: "Opens the calendar on the chosen date",
      then: { focus: chosen },
    },
    {
      keys: "ArrowRight",
      after: [{ click: choose }],
      does: "Moves to the next day, and back in a right-to-left page. Up and Down move by a week",
      then: { focus: day("Tuesday, April 15, 2031") },
    },
    {
      keys: "PageDown",
      after: [{ click: choose }],
      does: "Moves on a month, and with Shift a year. Page Up goes back",
      then: { focus: day("Wednesday, May 14, 2031"), tree: '- heading "May 2031"' },
    },
    {
      keys: "Enter",
      after: [{ click: choose }, { press: "ArrowRight" }],
      does: "Chooses the date, closes the calendar and gives the focus back to its button",
      then: { focus: choose, event: "change", tree: '- textbox "Delivery date": 04/15/2031' },
    },
    {
      keys: "Escape",
      after: [{ click: choose }],
      does: "Closes the calendar without choosing, and gives the focus back to its button",
      then: { focus: choose, tree: '- textbox "Delivery date": 04/14/2031' },
    },
  ],
  pointer: [
    {
      click: choose,
      does: "Opens the calendar on the chosen date",
      then: { focus: chosen, tree: '- dialog "April 2031"' },
    },
  ],
  accessibility: [
    "Name it with a label, as any field. Its calendar's button has a name of its own.",
    "Say in the help how to give the date, or that it can be typed. The calendar is not the only way in.",
    "Give a message for each problem, in the page's language. The browser's own words do not know about the dates that are not offered.",
    "The page's lang chooses the language of the calendar and the order of what is typed, so set it.",
  ],
  recommended: [
    "A date near today, or one a person knows, such as a delivery or an appointment.",
    "The earliest and latest dates there are, so the calendar shows only what can be chosen.",
  ],
  mistakes: [
    "A date of birth from a calendar. Let it be typed; the calendar is many pages away.",
    "Two date pickers for a range of dates. That needs its own design.",
    "Reading the input's text on the server. Read the value of its name, which is always 2031-04-14.",
  ],
  examples: {
    example: {
      shows: "A delivery date, with the earliest and latest and days that are not offered",
      tree: `
- text: Delivery date
- textbox "Delivery date": 04/14/2031
- button "Choose a date"
- paragraph: Type it, or choose it from the calendar`,
    },
  },
  text: {
    "Delivery date": { ar: "تاريخ التوصيل", ur: "ترسیل کی تاریخ" },
    "Choose a date": { ar: "اختر تاريخًا", ur: "تاریخ منتخب کریں" },
    "Previous month": { ar: "الشهر السابق", ur: "پچھلا مہینہ" },
    "Next month": { ar: "الشهر التالي", ur: "اگلا مہینہ" },
    "Type it, or choose it from the calendar": {
      ar: "اكتبه، أو اختره من التقويم",
      ur: "اسے لکھیں، یا کیلنڈر سے منتخب کریں",
      long: {
        en: "Type it as day, month and year in the order your language writes them, or choose it from the calendar",
        ar: "اكتبه باليوم والشهر والسنة بالترتيب الذي تكتبه لغتك، أو اختره من التقويم",
        ur: "اسے دن، مہینے اور سال کی اس ترتیب میں لکھیں جس میں آپ کی زبان لکھتی ہے، یا کیلنڈر سے منتخب کریں",
      },
    },
    "Enter a whole date, with its day, month and year": {
      ar: "أدخل تاريخًا كاملًا، باليوم والشهر والسنة",
      ur: "پوری تاریخ درج کریں، دن، مہینے اور سال کے ساتھ",
    },
    "Deliveries start in March": { ar: "يبدأ التوصيل في مارس", ur: "ترسیل مارچ میں شروع ہوتی ہے" },
    "Deliveries end in June": { ar: "ينتهي التوصيل في يونيو", ur: "ترسیل جون میں ختم ہوتی ہے" },
    "We do not deliver on that day": {
      ar: "لا نوصّل في ذلك اليوم",
      ur: "ہم اس دن ترسیل نہیں کرتے",
    },
  },
} satisfies ComponentRecord;
