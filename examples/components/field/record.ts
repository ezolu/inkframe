import type { ComponentRecord, Part } from "../../component-record.ts";

const textbox = (name: string): Part => ({ role: "textbox", name });
const shop = textbox("Shop name");
const email = textbox("Email address");

export default {
  category: "Forms",
  use: "Gives a control its label, its help, and what is wrong with it.",
  properties: [
    {
      name: "label",
      type: "ReactNode",
      use: "What the control is for. It is always there to be seen",
      html: 'a label with the class ink-field-label, and the control\'s id in "for"',
    },
    {
      name: "help",
      type: "ReactNode",
      use: "What a person needs to know before they answer",
      html: "an element with the class ink-field-help, and its id in the control's aria-describedby",
    },
    {
      name: "error",
      type: "ReactNode",
      use: "What the app found wrong. The app takes it away when the value changes",
      html: 'an element with the class ink-field-error, role="alert" and its id in the control\'s aria-describedby, and aria-invalid="true" on the control. The script takes it away',
    },
    {
      name: "messages",
      type: "Partial<Record<FieldReason, string>>",
      default: "the browser's own words",
      use: "What to say for each reason the browser finds: valueMissing, typeMismatch, tooShort and the others of ValidityState",
      html: "data-value-missing, data-type-mismatch, data-too-short and so on, on the control",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "The control: an Input, a Textarea, a Select, a Checkbox or a Switch. The last two stand before their label",
      html: "the control, right after the label, also for a checkbox or a switch",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the field's",
      html: "class, after ink-field",
    },
  ],
  events: [
    { when: "The value changes", html: "input, on the control", react: "onChange, on the control" },
    {
      when: "A form is sent, and nothing in it is wrong",
      html: "submit, on the form",
      react: "onFormSubmit, on Form",
    },
  ],
  states: [
    { name: "rest", means: "Ready to be filled in" },
    {
      name: "invalid",
      example: "invalid",
      means: "Something is wrong with the value, and the error says what, after an icon",
    },
    {
      name: "corrected",
      example: "invalid",
      means: "The value was put right: the error and its colour are gone",
      do: [{ fill: email, with: "sofia@example.com" }],
    },
    {
      name: "required",
      example: "form",
      means: "The form cannot be sent without it. The label has a star",
    },
    {
      name: "sent-too-early",
      kind: "error",
      example: "form",
      means: "Each field says what is wrong, and the first of them has the focus",
      do: [{ focus: textbox("Full name") }, { press: "Enter" }],
    },
    {
      name: "left-to-right",
      example: "left-to-right",
      means: "The value runs from left to right, whichever way the page reads",
    },
    { name: "focus", means: "The keyboard is in the field", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the control", then: { focus: shop } },
    {
      keys: "Enter",
      example: "form",
      from: textbox("Full name"),
      does: "Sends the form, or goes to the first field that stops it",
      then: {
        focus: textbox("Full name"),
        tree: "- alert: Enter your full name",
      },
    },
  ],
  pointer: [
    {
      click: { role: "button", name: "Continue" },
      example: "form",
      does: "Goes to the first field that stops the form",
      then: { focus: textbox("Full name"), tree: "- alert: Enter your email address" },
    },
  ],
  accessibility: [
    "The label is a part of what a finger can hit, so keep it right above the control.",
    "An error is read out when it appears, and again with the label and the help when the field gets the focus.",
    "The script and React's Form check a field when a person leaves it, or sends the form. While they type, an error can only go.",
    "The star of a required field is not read out, since the control says it already. Say once, above the form, what the star means.",
    'An input of type email, tel or url is written from left to right in every language, and stands where the page starts. Give dir="ltr" to another input whose value is such, as a code is.',
  ],
  recommended: [
    'To disable a whole form while it is being sent, wrap its fields and submit button in <fieldset class="ink-field" disabled>. In React use <fieldset className="ink-field" disabled={sending}>.',
    "Around every input, textarea and select, and around a checkbox or a switch that stands alone.",
    "An error that says how to put it right: Enter a full email address, such as sofia@example.com.",
    "In React, inside Form. It stops a form that is not valid, and its errors property takes what a server found wrong, by the name of each control.",
  ],
  mistakes: [
    "A placeholder in the place of a label. It is gone once a person types.",
    "An empty help or error element that waits for its text. Put it there with its text, and take both away.",
    'An error that only says "Not valid".',
    "In HTML, form.checkValidity() to find out whether a button can be pressed. It shows every error, as sending the form does.",
  ],
  examples: {
    example: {
      shows: "A label and help",
      tree: `
- text: Shop name
- textbox "Shop name"
- paragraph: Customers see it on their receipts`,
    },
    invalid: {
      shows: "An error that a server found, until a person corrects it",
      tree: `
- text: Email address
- textbox "Email address" [invalid]: sofia@
- paragraph: We send your receipts here
- alert: Enter a full email address, such as sofia@example.com`,
    },
    "left-to-right": {
      shows: "An email address, which is written from left to right in every language",
      tree: `
- text: Reply to
- textbox "Reply to": sofia@example.com`,
    },
    form: {
      shows: "A form that says in each field what is wrong with it",
      tree: `
- text: Full name
- textbox "Full name" [required]
- text: Email address
- textbox "Email address" [required]
- paragraph: We send your receipts here
- button "Continue"`,
    },
  },
  text: {
    "Shop name": {
      ar: "اسم المتجر",
      ur: "دکان کا نام",
      long: {
        en: "The name of your shop as your customers know it",
        ar: "اسم متجرك كما يعرفه عملاؤك",
        ur: "آپ کی دکان کا نام جیسا آپ کے گاہک جانتے ہیں",
      },
    },
    "Customers see it on their receipts": {
      ar: "يراه العملاء على إيصالاتهم",
      ur: "گاہک اسے اپنی رسیدوں پر دیکھتے ہیں",
      long: {
        en: "Customers see it on their receipts, in their emails and at the top of your page",
        ar: "يراه العملاء على إيصالاتهم وفي رسائل البريد الإلكتروني وفي أعلى صفحتك",
        ur: "گاہک اسے اپنی رسیدوں پر، ای میلز میں اور آپ کے صفحے کے اوپر دیکھتے ہیں",
      },
    },
    "Full name": { ar: "الاسم الكامل", ur: "پورا نام" },
    "Reply to": { ar: "الرد على", ur: "جواب اس پتے پر" },
    "Enter your full name": { ar: "أدخل اسمك الكامل", ur: "اپنا پورا نام درج کریں" },
    "Email address": { ar: "البريد الإلكتروني", ur: "ای میل پتہ" },
    "We send your receipts here": {
      ar: "نرسل إيصالاتك إلى هنا",
      ur: "ہم آپ کی رسیدیں یہاں بھیجتے ہیں",
    },
    "Enter your email address": {
      ar: "أدخل بريدك الإلكتروني",
      ur: "اپنا ای میل پتہ درج کریں",
    },
    "Enter a full email address, such as sofia@example.com": {
      ar: "أدخل عنوان بريد إلكتروني كاملًا، مثل sofia@example.com",
      ur: "مکمل ای میل پتہ درج کریں، جیسے sofia@example.com",
      long: {
        en: "Enter a full email address, with the part after the @ sign too, such as sofia@example.com",
        ar: "أدخل عنوان بريد إلكتروني كاملًا، مع الجزء الذي يلي علامة @ أيضًا، مثل sofia@example.com",
        ur: "مکمل ای میل پتہ درج کریں، @ کے نشان کے بعد والا حصہ بھی، جیسے sofia@example.com",
      },
    },
    Continue: { ar: "متابعة", ur: "جاری رکھیں" },
  },
} satisfies ComponentRecord;
