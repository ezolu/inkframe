import type { ComponentRecord } from "../../component-record.ts";

// The plot reads the translated cells in HTML and the original cells on first React render.
function reading(en: string, ar: string, ur: string) {
  const text = { ar, ur };
  return { [en]: text, [ar]: text, [ur]: text };
}
const plot = { role: "slider", name: "Daily water use" };
const show = { role: "button", name: "Show table" };
const hide = { role: "button", name: "Hide table" };
export default {
  category: "Data",
  use: "Compare a sequence of readings from zero and inspect any exact value.",
  properties: [
    {
      name: "tableToggle",
      type: "{show:string, hide:string}",
      use: "Optional pair of translated button labels. Without them the table is for screen readers alone",
      html: "A quiet button with aria-expanded and two spans before .ink-bar-chart-data",
    },
    {
      name: "empty",
      type: "string",
      use: "Shown for an empty array",
      html: "A paragraph inside .ink-bar-chart, shown only when the table has no readings or is absent",
    },
    {
      name: "compact",
      type: "boolean",
      default: "false",
      use: "A short plot without guides or scale",
      html: "data-compact on .ink-bar-chart",
    },
    { name: "label", type: "string", use: "Names the plot and table", html: "caption" },
    {
      name: "readings",
      type: "{label:string, value:number, formatted:string}[]",
      use: "Each interval, its nonnegative value and the formatted amount with unit",
      html: "A row per interval with a row header and a cell containing the amount and data-value",
    },
  ],
  events: [{ when: "Toggle the table", html: "click" }],
  states: [
    { name: "compact", example: "compact", means: "A row with the two end labels" },
    { name: "zero", example: "zero", means: "Intervals with zero amounts are still available" },
    { name: "empty", example: "empty", means: "Only the app’s empty message" },
    { name: "rest", means: "The highest reading" },
    {
      name: "hover",
      means: "Read a column, including a zero, by pointing anywhere along it",
      do: [{ hover: plot }],
    },
    { name: "table", means: "Every reading is visible", do: [{ click: show }] },
    { name: "focus", means: "Inspect a column", do: [{ focus: plot }] },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Focuses the plot. Horizontal arrows follow the reading direction, Up advances and Down goes back. Home and End jump to the first and last readings.",
      then: { focus: plot },
    },
    {
      keys: "Tab",
      from: plot,
      does: "Moves directly to the optional table button",
      then: { focus: show },
    },
    {
      keys: "Enter",
      from: show,
      does: "Shows the table",
      then: { tree: '- button "Hide table" [expanded]' },
    },
    {
      keys: "Space",
      from: hide,
      after: [{ click: show }],
      does: "Hides the table without removing it from the reading order",
      then: { tree: '- button "Show table"\n- table "Daily water use"' },
    },
  ],
  pointer: [
    { click: show, does: "Shows the table", then: { tree: '- button "Hide table" [expanded]' } },
  ],
  accessibility: [
    "Use a specific caption and include units in each formatted reading. The plot announces the current interval and amount. The same table stays available to screen readers when closed.",
    "Include the table button when people need to compare precise amounts, especially if the columns are narrow. Without the HTML script, the table stays visible.",
  ],
  recommended: [
    "Use the overview for daily counts with a scale. Use compact for an hourly series in a list or table cell. Keep totals and other summaries alongside the chart.",
    "Hover or tap anywhere in a column. The first highest reading is shown until someone inspects another.",
    "Pass zero for a measured zero and an empty list for no readings. The chart preserves the order you supply.",
  ],
  mistakes: [
    "Mixing units, multiple series or negative values.",
    "Treating a missing reading as a measured zero.",
  ],
  examples: {
    example: {
      shows: "Water used each day",
      tree: `- slider "Daily water use"
- button "Show table"
- table "Daily water use":
  - caption: Daily water use
  - rowgroup:
    - row "1 June 12 L":
      - rowheader "1 June"
      - cell "12 L"
    - row "2 June 0 L":
      - rowheader "2 June"
      - cell "0 L"
    - row "3 June 6 L":
      - rowheader "3 June"
      - cell "6 L"
    - row "4 June 16 L":
      - rowheader "4 June"
      - cell "16 L"
    - row "5 June 14 L":
      - rowheader "5 June"
      - cell "14 L"
    - row "6 June 20 L":
      - rowheader "6 June"
      - cell "20 L"
    - row "7 June 8 L":
      - rowheader "7 June"
      - cell "8 L"`,
    },
    compact: {
      shows: "Hourly readings in a short row without a table button",
      tree: `- slider "Hourly water use"
- table "Hourly water use":
  - caption: Hourly water use
  - rowgroup:
    - row "08:00 0 L":
      - rowheader "08:00"
      - cell "0 L"
    - row "09:00 6 L":
      - rowheader "09:00"
      - cell "6 L"
    - row "10:00 14 L":
      - rowheader "10:00"
      - cell "14 L"
    - row "11:00 8 L":
      - rowheader "11:00"
      - cell "8 L"
    - row "12:00 12 L":
      - rowheader "12:00"
      - cell "12 L"
    - row "13:00 0 L":
      - rowheader "13:00"
      - cell "0 L"`,
    },
    zero: {
      shows: "All recorded values are zero",
      tree: `- slider "Hourly water use"
- table "Hourly water use":
  - caption: Hourly water use
  - rowgroup:
    - row "08:00 0 L":
      - rowheader "08:00"
      - cell "0 L"
    - row "09:00 0 L":
      - rowheader "09:00"
      - cell "0 L"
    - row "10:00 0 L":
      - rowheader "10:00"
      - cell "0 L"`,
    },
    empty: { shows: "No readings have arrived", tree: "- paragraph: No readings yet" },
  },
  text: {
    ...reading("6 June · 20 L", "٦ يونيو · ٢٠ لتر", "6 جون · 20 لیٹر"),
    ...reading("10:00 · 14 L", "10:00 · ١٤ لتر", "10:00 · 14 لیٹر"),
    ...reading("08:00 · 0 L", "08:00 · ٠ لتر", "08:00 · 0 لیٹر"),
    "Hourly water use": { ar: "استهلاك المياه بالساعة", ur: "فی گھنٹہ پانی کا استعمال" },
    "No readings yet": { ar: "لا توجد قراءات بعد", ur: "ابھی کوئی پیمائش نہیں ہوئی" },

    "Show table": { ar: "عرض الجدول", ur: "جدول دکھائیں" },
    "Hide table": { ar: "إخفاء الجدول", ur: "جدول چھپائیں" },

    "Daily water use": {
      ar: "استهلاك المياه اليومي",
      ur: "روزانہ پانی کا استعمال",
      long: {
        en: "Daily water use in the kitchen garden",
        ar: "استهلاك المياه اليومي في حديقة المطبخ",
        ur: "سبزیوں کے باغ میں روزانہ پانی کا استعمال",
      },
    },
    "1 June": {
      ar: "١ يونيو",
      ur: "1 جون",
      long: { en: "Monday, 1 June 2026", ar: "الاثنين، ١ يونيو ٢٠٢٦", ur: "پیر، 1 جون 2026" },
    },
    "2 June": { ar: "٢ يونيو", ur: "2 جون" },
    "3 June": { ar: "٣ يونيو", ur: "3 جون" },
    "4 June": { ar: "٤ يونيو", ur: "4 جون" },
    "5 June": { ar: "٥ يونيو", ur: "5 جون" },
    "6 June": { ar: "٦ يونيو", ur: "6 جون" },
    "7 June": {
      ar: "٧ يونيو",
      ur: "7 جون",
      long: { en: "Sunday, 7 June 2026", ar: "الأحد، ٧ يونيو ٢٠٢٦", ur: "اتوار، 7 جون 2026" },
    },
    "12 L": { ar: "١٢ لتر", ur: "12 لیٹر" },
    "0 L": { ar: "٠ لتر", ur: "0 لیٹر" },
    "6 L": { ar: "٦ لتر", ur: "6 لیٹر" },
    "16 L": { ar: "١٦ لتر", ur: "16 لیٹر" },
    "14 L": { ar: "١٤ لتر", ur: "14 لیٹر" },
    "20 L": { ar: "٢٠ لتر", ur: "20 لیٹر" },
    "8 L": { ar: "٨ لتر", ur: "8 لیٹر" },
  },
} satisfies ComponentRecord;
