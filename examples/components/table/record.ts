import type { ComponentRecord } from "../../component-record.ts";

const members = { role: "region", name: "Members" };
const amina = { role: "checkbox", name: "Select Amina Yusuf" };
const tomas = { role: "checkbox", name: "Select Tomás Reyes" };

export default {
  showcase: "Managing members",
  category: "Data",
  use: "Records in rows, with what each holds in columns, to compare and to pick some out.",
  properties: [
    {
      name: "data-marked",
      type: "string",
      use: "Mark one comparison column from its heading to its last cell",
      html: "data-marked on each cell. Use aria-current on the heading when it names the current item",
    },
    {
      name: "aria-label",
      type: "string",
      use: "The table's name, which is also its caption's. One of this and aria-labelledby is needed",
      html: 'aria-label="…" on ink-table-scroll, with role="region" and tabindex="0"',
    },
    {
      name: "density",
      type: '"default" | "compact"',
      default: '"default"',
      use: "Rows of at least 56px, or of 44px, which still leaves a finger room",
      html: 'data-density="compact" on ink-table',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, on the table, which win over its own",
      html: "class, after ink-table",
    },
  ],
  events: [],
  variables: { "--ink-table-row": "The least height of a row" },
  states: [
    {
      name: "rest",
      means: "The first row is selected: its checkbox is ticked, and the row is tinted",
    },
    { name: "focus", means: "The table has the focus, to scroll it", do: [{ press: "Tab" }] },
    {
      name: "selected",
      means: "Two rows are selected",
      do: [{ click: tomas }],
    },
    { name: "compact", example: "compact", means: "Rows of 44px" },
    { name: "comparison", example: "comparison", means: "A line runs down the marked column" },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Goes to the table, which the arrow keys then scroll when it is wider than its place",
      then: { focus: members },
    },
    {
      keys: "Tab",
      from: members,
      does: "Goes to the first row's checkbox",
      then: { focus: amina },
    },
    {
      keys: "Space",
      from: tomas,
      does: "Selects the row",
      then: { tree: `- checkbox "Select Tomás Reyes" [checked]` },
    },
  ],
  pointer: [
    {
      click: tomas,
      does: "Selects the row",
      then: { tree: `- checkbox "Select Tomás Reyes" [checked]` },
    },
  ],
  accessibility: [
    "Mark every cell in one column. Explain the mark in the heading in words. For the current column, mark the heading with aria-current and the cells below it with data-marked.",
    "Give it a caption, and the same name: the region that scrolls is called by it.",
    'Each column\'s heading is a th with scope="col", and each row\'s name a th with scope="row", so that a screen reader says them as it moves.',
    "A row is selected by its checkbox, named after the row. The tint only helps: the tick is what says it.",
    "Each row's action names its record, as Edit Amina Yusuf.",
    "Mark cells of numbers, amounts and dates data-numeric: they end on one line and keep their own order in Arabic and Urdu.",
  ],
  recommended: [
    "Keep button labels short. Like badges, they stay on one line as the table scrolls.",
    "For records that people compare across columns, such as what each member has paid.",
    "Compact for many rows that people scan; the default otherwise. Either keeps 44px for a finger.",
    "Few columns on a phone. What does not fit scrolls inside the table, and never the page.",
  ],
  mistakes: [
    "A table to lay out a page. It is for records alone.",
    "A row that does something when it is clicked anywhere. Put a link on its name.",
    "A selected row shown by its colour alone.",
    "Sorting, resizing or editing in cells. A data grid is not part of InkFrame.",
  ],
  examples: {
    example: {
      shows: "Members, one selected, with their state, what they paid and an action",
      tree: `
- region "Members":
  - table "Members":
    - caption: Members
    - rowgroup:
      - row "Name Status Paid this year":
        - cell
        - columnheader "Name"
        - columnheader "Status"
        - columnheader "Paid this year"
        - cell
    - rowgroup:
      - row "Select Amina Yusuf Amina Yusuf Paid £120.00 Edit Amina Yusuf":
        - cell "Select Amina Yusuf":
          - checkbox "Select Amina Yusuf" [checked]
        - rowheader "Amina Yusuf"
        - cell "Paid"
        - cell "£120.00"
        - cell "Edit Amina Yusuf":
          - button "Edit Amina Yusuf"
      - row "Select Tomás Reyes Tomás Reyes Overdue £45.50 Edit Tomás Reyes":
        - cell "Select Tomás Reyes":
          - checkbox "Select Tomás Reyes"
        - rowheader "Tomás Reyes"
        - cell "Overdue"
        - cell "£45.50"
        - cell "Edit Tomás Reyes":
          - button "Edit Tomás Reyes"
      - row "Select Lena Park Lena Park Due soon £1,080.00 Edit Lena Park":
        - cell "Select Lena Park":
          - checkbox "Select Lena Park"
        - rowheader "Lena Park"
        - cell "Due soon"
        - cell "£1,080.00"
        - cell "Edit Lena Park":
          - button "Edit Lena Park"`,
    },
    compact: {
      shows: "The same members, in compact rows",
      tree: `
- region "Members":
  - table "Members":
    - caption: Members
    - rowgroup:
      - row "Name Status Paid this year":
        - cell
        - columnheader "Name"
        - columnheader "Status"
        - columnheader "Paid this year"
        - cell
    - rowgroup:
      - row "Select Amina Yusuf Amina Yusuf Paid £120.00 Edit Amina Yusuf":
        - cell "Select Amina Yusuf":
          - checkbox "Select Amina Yusuf" [checked]
        - rowheader "Amina Yusuf"
        - cell "Paid"
        - cell "£120.00"
        - cell "Edit Amina Yusuf":
          - button "Edit Amina Yusuf"
      - row "Select Tomás Reyes Tomás Reyes Overdue £45.50 Edit Tomás Reyes":
        - cell "Select Tomás Reyes":
          - checkbox "Select Tomás Reyes"
        - rowheader "Tomás Reyes"
        - cell "Overdue"
        - cell "£45.50"
        - cell "Edit Tomás Reyes":
          - button "Edit Tomás Reyes"
      - row "Select Lena Park Lena Park Due soon £1,080.00 Edit Lena Park":
        - cell "Select Lena Park":
          - checkbox "Select Lena Park"
        - rowheader "Lena Park"
        - cell "Due soon"
        - cell "£1,080.00"
        - cell "Edit Lena Park":
          - button "Edit Lena Park"`,
    },
    comparison: {
      shows: "Compare each member’s payments with the current member’s",
      tree: `
- region "Member payments":
  - table "Member payments":
    - caption: Member payments
    - rowgroup:
      - row "Name Amina Yusuf Current Tomás Reyes Lena Park":
        - columnheader "Name"
        - columnheader "Amina Yusuf Current"
        - columnheader "Tomás Reyes"
        - columnheader "Lena Park"
    - rowgroup:
      - row "Paid this year £120.00 £45.50 £1,080.00":
        - rowheader "Paid this year"
        - cell "£120.00"
        - cell "£45.50"
        - cell "£1,080.00"
      - row "Status Paid Overdue Due soon":
        - rowheader "Status"
        - cell "Paid"
        - cell "Overdue"
        - cell "Due soon"
      - row "Details Current View info for Tomás Reyes View info for Lena Park":
        - rowheader "Details"
        - cell "Current"
        - cell "View info for Tomás Reyes":
          - button "View info for Tomás Reyes"
        - cell "View info for Lena Park":
          - button "View info for Lena Park"`,
    },
  },
  text: {
    Current: { ar: "الحالي", ur: "موجودہ" },
    "Member payments": { ar: "مدفوعات الأعضاء", ur: "اراکین کی ادائیگیاں" },
    Details: { ar: "التفاصيل", ur: "تفصیلات" },
    "View info": { ar: "عرض التفاصيل", ur: "تفصیلات دیکھیں" },
    "for Tomás Reyes": { ar: "عن توماس رييس", ur: "ٹوماس ریئس کی" },
    "for Lena Park": { ar: "عن لينا بارك", ur: "لینا پارک کی" },
    Members: { ar: "الأعضاء", ur: "اراکین" },
    Name: { ar: "الاسم", ur: "نام" },
    Status: { ar: "الحالة", ur: "حالت" },
    "Paid this year": {
      ar: "المدفوع هذا العام",
      ur: "اس سال ادا شدہ",
      long: {
        en: "Paid this year, subscriptions and tickets together",
        ar: "المدفوع هذا العام، الاشتراكات والتذاكر معًا",
        ur: "اس سال ادا شدہ، رکنیتیں اور ٹکٹ ملا کر",
      },
    },
    "Amina Yusuf": {
      ar: "أمينة يوسف",
      ur: "امینہ یوسف",
      long: {
        en: "Amina Yusuf Abdullahi-Okonkwo",
        ar: "أمينة يوسف عبد الله أوكونكوو",
        ur: "امینہ یوسف عبداللہی اوکونکوو",
      },
    },
    "Tomás Reyes": { ar: "توماس رييس", ur: "ٹوماس ریئس" },
    "Lena Park": { ar: "لينا بارك", ur: "لینا پارک" },
    Paid: { ar: "مدفوع", ur: "ادا شدہ" },
    "Due soon": { ar: "يستحق قريبًا", ur: "جلد واجب الادا" },
    Overdue: { ar: "متأخر", ur: "تاخیر شدہ" },
    "Edit Amina Yusuf": { ar: "تعديل أمينة يوسف", ur: "امینہ یوسف میں ترمیم کریں" },
    "Edit Tomás Reyes": { ar: "تعديل توماس رييس", ur: "ٹوماس ریئس میں ترمیم کریں" },
    "Edit Lena Park": { ar: "تعديل لينا بارك", ur: "لینا پارک میں ترمیم کریں" },
    "Select Amina Yusuf": { ar: "تحديد أمينة يوسف", ur: "امینہ یوسف کو منتخب کریں" },
    "Select Tomás Reyes": { ar: "تحديد توماس رييس", ur: "ٹوماس ریئس کو منتخب کریں" },
    "Select Lena Park": { ar: "تحديد لينا بارك", ur: "لینا پارک کو منتخب کریں" },
  },
} satisfies ComponentRecord;
