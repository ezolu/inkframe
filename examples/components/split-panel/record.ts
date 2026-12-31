import type { ComponentRecord, Part } from "../../component-record.ts";

const phone: Part = { role: "textbox", name: "Phone number" };
const interest: Part = { role: "textbox", name: "What you would like to see" };

export default {
  showcase: "Account settings",
  category: "Layout",
  use: "Shows two panes side by side. In a narrow space they stack, or a list gives way to its detail.",
  properties: [
    {
      name: "children",
      type: "[ReactNode, ReactNode]",
      use: "The two panes, in the order they are read. When one of them is null, the other has all the room",
      html: "two elements",
    },
    {
      name: "wider",
      type: '"start" | "end"',
      default: "both as wide as each other",
      use: "Which pane is twice as wide as the other",
      html: 'data-wider="end"',
    },
    {
      name: "listDetail",
      type: '"list" | "detail"',
      default: "stack both panes below 640px",
      use: "Which pane to show below 816px of panel width. Put the list first and the detail second. At 816px and above both panes show",
      html: 'data-list-detail="list" or data-list-detail="detail"',
    },
    {
      name: "data-back",
      type: "attribute",
      use: "On the link back to the list, a direct child of the detail pane. The panel hides it when both panes show",
      html: "data-back on the link",
    },
    {
      name: "gap",
      type: "1 | 2 | 3 | 4 | 6 | 8 | 12",
      default: "4",
      use: "The space between the panes, in steps of 4px: 4 is 16px",
      html: 'data-gap="8"',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<div />",
      use: "Another element to be, such as <form />",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the split panel's",
      html: "class, after ink-split-panel",
    },
  ],
  events: [],
  states: [
    {
      name: "side-by-side",
      means: "It has 640px or more, and the panes are as tall as each other",
    },
    { name: "uneven", example: "uneven", means: "One pane is twice as wide as the other" },
    {
      name: "stacked",
      size: "phone",
      means: "It has less than 640px: the first pane is above the second",
      do: [{ focus: phone }],
    },
    {
      name: "list",
      example: "list",
      size: "phone",
      means: "Only the list is shown before a record is chosen",
    },
    {
      name: "detail",
      example: "detail",
      size: "phone",
      means: "Only the chosen record and the link back to the list are shown",
    },
    {
      name: "both",
      example: "detail",
      kind: "selected",
      means: "The current row is marked beside its detail and there is no link back",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      from: phone,
      does: "Goes from the last control of the first pane to the first of the second",
      then: { focus: interest },
    },
    {
      keys: "Tab",
      size: "phone",
      from: phone,
      does: "Goes the same way when the panes are under each other",
      then: { focus: interest },
    },
    {
      keys: "Tab",
      example: "detail",
      size: "phone",
      does: "Goes straight to the link back, skipping the hidden list",
      then: { focus: { role: "link", name: "Back to members" } },
    },
    {
      keys: "Tab",
      example: "detail",
      from: { role: "link", name: "Lena Park" },
      does: "Leaves the panel after the last member when both panes show",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "The first pane is read first, and is at the start of the line: at the right in Arabic and Urdu. Write first what is needed first.",
    "A pane with a heading is a section. A list that leads to what the other pane shows is a nav.",
    "Set aria-current on the chosen link and mark the row in words too. A hidden pane is out of the reading and tab order.",
    "When changing the view in place, move focus to the new heading and return it to the chosen row on the way back.",
  ],
  recommended: [
    'Use listDetail="list" on the list page and listDetail="detail" on a record page. Give the links your own page addresses. The server can render either page without a script.',
    'Give the detail more room with wider="end". Leave listDetail out for a text beside a form.',
    "Panes that are cards, stacks or any other element. The panel itself draws nothing.",
    "It looks at the room it has and not at the screen, so it also works in a narrow column of a wide page.",
  ],
  mistakes: [
    "Three panes. Put parts of one kind in a grid.",
    "The order property to swap the panes. What Tab reaches next is then not what is seen next.",
    "The main action in a pane that is far down once they are under each other.",
  ],
  examples: {
    example: {
      shows: "A form in two parts",
      tree: `
- heading "About you" [level=2]
- text: Full name
- textbox "Full name"
- text: Phone number
- textbox "Phone number"
- heading "Your visit" [level=2]
- text: What you would like to see
- textbox "What you would like to see"
- button "Book a visit"`,
    },
    uneven: {
      shows: "A text beside the form it is about",
      tree: `
- heading "Come and see" [level=2]
- paragraph: Visits are on Saturdays. One of us shows you round, and you can try your hand at a bed.
- text: Full name
- textbox "Full name"
- button "Book a visit"`,
    },
    list: {
      shows: "A list of members before a choice is made",
      tree: `
- navigation "Members":
  - heading "Owing" [level=2]
  - list:
    - listitem:
      - paragraph:
        - link "Tomás Reyes":
          - /url: /members/tomas
      - text: £45.50
  - heading "Paid" [level=2]
  - list:
    - listitem:
      - paragraph:
        - link "Amina Yusuf":
          - /url: /members/amina
      - text: £120.00
    - listitem:
      - paragraph:
        - link "Lena Park":
          - /url: /members/lena
      - text: £1,080.00
- heading "Choose a member" [level=2]
- paragraph: Select a name to see their payments.`,
    },
    detail: {
      shows: "The selected member and a way back on a narrow screen",
      tree: `
- navigation "Members":
  - heading "Owing" [level=2]
  - list:
    - listitem:
      - paragraph:
        - link "Tomás Reyes":
          - /url: /members/tomas
        - text: Current
      - text: £45.50
  - heading "Paid" [level=2]
  - list:
    - listitem:
      - paragraph:
        - link "Amina Yusuf":
          - /url: /members/amina
      - text: £120.00
    - listitem:
      - paragraph:
        - link "Lena Park":
          - /url: /members/lena
      - text: £1,080.00
- heading "Tomás Reyes" [level=2]
- paragraph: Joined 14 January 2025
- paragraph: Paid this year £45.50`,
    },
  },
  text: {
    Members: { ar: "الأعضاء", ur: "اراکین" },
    "Choose a member": { ar: "اختر عضوًا", ur: "رکن منتخب کریں" },
    "Select a name to see their payments.": {
      ar: "اختر اسمًا للاطلاع على مدفوعاته.",
      ur: "ادائیگیاں دیکھنے کے لیے نام منتخب کریں۔",
    },
    "Back to members": { ar: "العودة إلى الأعضاء", ur: "اراکین پر واپس جائیں" },
    "Paid this year": { ar: "المدفوع هذا العام", ur: "اس سال ادا شدہ" },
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

    "Joined 14 January 2025": { ar: "انضم في 14 يناير 2025", ur: "14 جنوری 2025 کو شامل ہوئے" },
    Paid: { ar: "مدفوع", ur: "ادا شدہ" },
    "About you": { ar: "عنك", ur: "آپ کے بارے میں" },
    "Full name": { ar: "الاسم الكامل", ur: "پورا نام" },
    "Phone number": { ar: "رقم الهاتف", ur: "فون نمبر" },
    "Your visit": {
      ar: "زيارتك",
      ur: "آپ کا دورہ",
      long: {
        en: "Your visit to the garden and the old greenhouse",
        ar: "زيارتك للحديقة والبيت الزجاجي القديم",
        ur: "باغ اور پرانے گرین ہاؤس کا آپ کا دورہ",
      },
    },
    "What you would like to see": {
      ar: "ما تود رؤيته",
      ur: "آپ کیا دیکھنا چاہیں گے",
      long: {
        en: "What you would like to see while you are here, and who comes with you",
        ar: "ما تود رؤيته أثناء وجودك هنا، ومن سيأتي معك",
        ur: "یہاں رہتے ہوئے آپ کیا دیکھنا چاہیں گے، اور آپ کے ساتھ کون آئے گا",
      },
    },
    "Book a visit": { ar: "احجز زيارة", ur: "دورہ بک کریں" },
    "Come and see": { ar: "تعال وشاهد", ur: "آئیں اور دیکھیں" },
    "Visits are on Saturdays. One of us shows you round, and you can try your hand at a bed.": {
      ar: "الزيارات أيام السبت. يرافقك أحدنا في جولة، ويمكنك أن تجرب العمل في أحد الأحواض.",
      ur: "دورے ہفتے کے دن ہوتے ہیں۔ ہم میں سے کوئی آپ کو باغ دکھاتا ہے، اور آپ کسی کیاری میں کام کر کے دیکھ سکتے ہیں۔",
      long: {
        en: "Visits are on Saturdays, whatever the weather. One of us shows you round, tells you what grows where, and you can try your hand at a bed. Bring gloves and shoes that can get muddy.",
        ar: "الزيارات أيام السبت مهما كان الطقس. يرافقك أحدنا في جولة ويخبرك بما ينمو في كل مكان، ويمكنك أن تجرب العمل في أحد الأحواض. أحضر قفازات وحذاء لا بأس أن يتسخ.",
        ur: "دورے ہفتے کے دن ہوتے ہیں، موسم جیسا بھی ہو۔ ہم میں سے کوئی آپ کو باغ دکھاتا ہے اور بتاتا ہے کہ کہاں کیا اگتا ہے، اور آپ کسی کیاری میں کام کر کے دیکھ سکتے ہیں۔ دستانے اور ایسے جوتے لائیں جن پر مٹی لگ سکے۔",
      },
    },
  },
} satisfies ComponentRecord;
