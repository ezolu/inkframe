import type { ComponentRecord } from "../../component-record.ts";

const edit = { role: "button", name: "Edit Amina Yusuf" };

export default {
  category: "Data",
  use: "Records one under another, each on a row that says what it is, with its state and its actions at the end.",
  properties: [
    {
      name: "aria-current",
      type: 'AriaAttributes["aria-current"]',
      use: "On the link in the title of the current ListItem",
      html: 'aria-current="true" on the link in ink-list-item-title',
    },
    {
      name: "density",
      type: '"default" | "compact"',
      default: '"default"',
      use: "Rows of at least 56px, or of 44px, which still leaves a finger room",
      html: 'data-density="compact" on ink-list',
    },
    {
      name: "start",
      type: "ReactNode",
      use: "Of a ListItem: what comes before it, such as an avatar",
      html: "the first child of ink-list-item",
    },
    {
      name: "title",
      type: "ReactNode",
      use: "Of a ListItem: what the record is",
      html: "ink-list-item-title, in ink-list-item-body",
    },
    {
      name: "description",
      type: "ReactNode",
      use: "Of a ListItem: a line more on it",
      html: "ink-list-item-description, in ink-list-item-body",
    },
    {
      name: "end",
      type: "ReactNode",
      use: "Of a ListItem: its state, a date or a number, and its actions",
      html: "ink-list-item-end",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "Rows of 56px, a fine line between them" },
    { name: "action-focus", means: "A row's action has the focus", do: [{ press: "Tab" }] },
    { name: "compact", example: "compact", means: "Rows of 44px" },
    {
      name: "current",
      example: "current",
      means: "The row with the current link has a line at the start edge",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      example: "current",
      does: "Goes to the first member link",
      then: { focus: { role: "link", name: "Tomás Reyes" } },
    },
    {
      keys: "Tab",
      does: "Goes to the first row's action",
      then: { focus: edit },
    },
    {
      keys: "Tab",
      from: edit,
      does: "Goes to the next row's action",
      then: { focus: { role: "button", name: "Edit Tomás Reyes" } },
    },
  ],
  accessibility: [
    "Put aria-current on one title link. Say Current beside it so the mark is clear without colour.",
    "Each row's action names its record, as Edit Amina Yusuf, since a screen reader may reach it alone.",
    "An avatar beside a name is decorative, so that the name is heard once.",
    "A row is not a control. To open a record, put a link on its title.",
  ],
  recommended: [
    "For a few records with little to compare, or on a phone, where a table would scroll.",
    "Compact for long lists that people scan; the default where each row says more.",
  ],
  mistakes: [
    "A row that does something when it is clicked anywhere. A keyboard cannot reach it.",
    "Columns of numbers to compare across rows. That is a table.",
  ],
  examples: {
    example: {
      shows: "Members, each with their state and an action",
      tree: `
- list:
  - listitem:
    - paragraph: Amina Yusuf
    - paragraph: Joined 3 March 2026
    - text: Paid
    - button "Edit Amina Yusuf"
  - listitem:
    - paragraph: Tomás Reyes
    - paragraph: Joined 14 January 2025
    - text: Overdue
    - button "Edit Tomás Reyes"
  - listitem:
    - paragraph: Lena Park
    - paragraph: Joined 9 November 2024
    - text: Due soon
    - button "Edit Lena Park"`,
    },
    compact: {
      shows: "The same members, in compact rows",
      tree: `
- list:
  - listitem:
    - paragraph: Amina Yusuf
    - paragraph: Joined 3 March 2026
    - text: Paid
    - button "Edit Amina Yusuf"
  - listitem:
    - paragraph: Tomás Reyes
    - paragraph: Joined 14 January 2025
    - text: Overdue
    - button "Edit Tomás Reyes"
  - listitem:
    - paragraph: Lena Park
    - paragraph: Joined 9 November 2024
    - text: Due soon
    - button "Edit Lena Park"`,
    },
    current: {
      shows: "Members grouped by payment status, with the current record marked",
      tree: `
- heading "Owing" [level=2]
- list:
  - listitem:
    - paragraph:
      - link "Tomás Reyes":
        - /url: "#tomas"
      - text: Current
    - text: £45.50
- heading "Paid" [level=2]
- list:
  - listitem:
    - paragraph:
      - link "Amina Yusuf":
        - /url: "#amina"
    - text: £120.00
  - listitem:
    - paragraph:
      - link "Lena Park":
        - /url: "#lena"
    - text: £1,080.00`,
    },
  },
  text: {
    Current: { ar: "الحالي", ur: "موجودہ" },
    Owing: { ar: "مستحق", ur: "واجب الادا" },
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
    AY: { ar: "أي", ur: "اي" },
    TR: { ar: "تر", ur: "ٹر" },
    LP: { ar: "لب", ur: "لپ" },
    "Joined 3 March 2026": { ar: "انضمت في 3 مارس 2026", ur: "3 مارچ 2026 کو شامل ہوئیں" },
    "Joined 14 January 2025": { ar: "انضم في 14 يناير 2025", ur: "14 جنوری 2025 کو شامل ہوئے" },
    "Joined 9 November 2024": { ar: "انضمت في 9 نوفمبر 2024", ur: "9 نومبر 2024 کو شامل ہوئیں" },
    Paid: { ar: "مدفوع", ur: "ادا شدہ" },
    "Due soon": { ar: "يستحق قريبًا", ur: "جلد واجب الادا" },
    Overdue: { ar: "متأخر", ur: "تاخیر شدہ" },
    "Edit Amina Yusuf": { ar: "تعديل أمينة يوسف", ur: "امینہ یوسف میں ترمیم کریں" },
    "Edit Tomás Reyes": { ar: "تعديل توماس رييس", ur: "ٹوماس ریئس میں ترمیم کریں" },
    "Edit Lena Park": { ar: "تعديل لينا بارك", ur: "لینا پارک میں ترمیم کریں" },
  },
} satisfies ComponentRecord;
