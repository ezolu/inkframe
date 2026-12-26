import type { ComponentRecord, Part } from "../../component-record.ts";

const note: Part = { role: "textbox", name: "Delivery note" };

export default {
  category: "Forms",
  use: "Takes text of more than one line, such as a message or a description.",
  properties: [
    {
      name: "rows",
      type: "number",
      default: "2",
      use: "How many lines it shows. A person can pull it taller",
      html: 'rows="4"',
    },
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "Its height with one row, and the room around its text: 32px, 36px or 44px",
      html: 'data-size="comfortable"',
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "It cannot be used now, and is not sent with the form",
      html: "disabled",
    },
    {
      name: "readOnly",
      type: "boolean",
      default: "false",
      use: "It can be read, copied and sent, and not changed",
      html: "readonly",
    },
    {
      name: "required",
      type: "boolean",
      default: "false",
      use: "The form cannot be sent without it",
      html: "required",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the textarea's",
      html: "class, after ink-textarea",
    },
  ],
  events: [
    { when: "A person types, pastes or clears", html: "input", react: "onChange" },
    { when: "A person leaves it", html: "blur", react: "onBlur" },
  ],
  states: [
    { name: "rest", means: "Ready to be filled in. The text in it is only a hint" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: note }] },
    { name: "focus", means: "What is typed goes here", do: [{ press: "Tab" }] },
    {
      name: "long-value",
      means: "The text takes more lines than it shows, and scrolls",
      size: "phone",
      do: [
        {
          fill: note,
          with: "Please leave it in the blue box behind the gate. The bell does not work, so knock twice. If nobody is in, the neighbours at number four take parcels until six.",
        },
        { press: "Control+Home" },
      ],
    },
    { name: "invalid", example: "invalid", means: "Its text is wrong, and an error says why" },
    {
      name: "invalid-focus",
      example: "invalid",
      means: "Its text is wrong, and a person is here to correct it",
      do: [{ press: "Tab" }],
    },
    { name: "disabled", example: "disabled", means: "It cannot be used now" },
    {
      name: "read-only",
      example: "read-only",
      means: "It can be read and copied, and not changed",
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the textarea", then: { focus: note } },
    { keys: "Enter", from: note, does: "Starts a new line", then: { focus: note, event: "input" } },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  pointer: [{ click: note, does: "Puts the cursor in it", then: { focus: note } }],
  accessibility: [
    "Its name comes from the label of the field it is in.",
    "Tab leaves it, so a person is never caught in it. Do not make Tab indent the text.",
  ],
  recommended: ["As many rows as the usual answer takes, so that a person sees how much to write."],
  mistakes: [
    "A textarea for one line, where Enter would be expected to send the form. Use an input.",
    "A limit on the length that a person meets only when they send the form. Say it in the field's help.",
  ],
  examples: {
    example: {
      shows: "Text of a few lines",
      tree: `
- text: Delivery note
- textbox "Delivery note":
  - /placeholder: Where to leave the parcel`,
    },
    sizes: {
      shows: "The three heights, with one row",
      tree: `
- text: Compact
- textbox "Compact": Ring twice
- text: Default
- textbox "Default": Ring twice
- text: Comfortable
- textbox "Comfortable": Ring twice`,
    },
    invalid: {
      shows: "Text that has to be corrected",
      tree: `
- text: Delivery note
- textbox "Delivery note" [invalid]
- alert: Say where to leave the parcel`,
    },
    disabled: {
      shows: "A textarea that cannot be used now",
      tree: `
- text: Delivery note
- textbox "Delivery note" [disabled]: Ring twice`,
    },
    "read-only": {
      shows: "Text that cannot be changed here",
      tree: `
- text: Delivery note
- textbox "Delivery note": Ring twice`,
    },
  },
  text: {
    "Delivery note": {
      ar: "ملاحظة التوصيل",
      ur: "ترسیل کا نوٹ",
      long: {
        en: "Anything the driver should know before they set out",
        ar: "أي شيء ينبغي أن يعرفه السائق قبل أن ينطلق",
        ur: "کوئی بھی بات جو ڈرائیور کو نکلنے سے پہلے معلوم ہونی چاہیے",
      },
    },
    "Where to leave the parcel": {
      ar: "أين نترك الطرد",
      ur: "پارسل کہاں چھوڑیں",
    },
    "Say where to leave the parcel": {
      ar: "اذكر أين نترك الطرد",
      ur: "بتائیں کہ پارسل کہاں چھوڑیں",
    },
    Compact: { ar: "مضغوط", ur: "مختصر" },
    Default: { ar: "افتراضي", ur: "معمول کا" },
    Comfortable: { ar: "مريح", ur: "کشادہ" },
  },
} satisfies ComponentRecord;
