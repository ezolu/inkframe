import type { ComponentRecord, Part } from "../../component-record.ts";

const summary: Part = { role: "checkbox", name: "Send me a weekly summary" };
const second: Part = { role: "checkbox", name: "Second order" };
const terms: Part = { role: "checkbox", name: "I accept the terms" };

export default {
  category: "Forms",
  featured: 9,
  use: "Says that something is so, or is wanted. It takes effect when the form is sent.",
  properties: [
    {
      name: "name",
      type: "string",
      use: "What the form calls it. A checkbox that is not selected is not sent",
      html: 'name="summary"',
    },
    {
      name: "value",
      type: "string",
      default: '"on"',
      use: "What the form sends when it is selected",
      html: 'value="weekly"',
    },
    {
      name: "defaultChecked",
      type: "boolean",
      default: "false",
      use: "It is selected to begin with",
      html: "checked",
    },
    {
      name: "checked",
      type: "boolean",
      use: "Whether it is selected, when the app keeps that itself",
      html: "the checked property, in a script",
    },
    {
      name: "indeterminate",
      type: "boolean",
      default: "false",
      use: "It is partly selected: some of what it stands for is. The app works out when",
      html: "data-indeterminate, which the checkbox's script reads as the page opens, or the indeterminate property, in a script of the app",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "It cannot be changed now, and is not sent with the form",
      html: "disabled",
    },
    {
      name: "required",
      type: "boolean",
      default: "false",
      use: "The form cannot be sent until it is selected",
      html: "required",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the checkbox's",
      html: "class, after ink-checkbox",
    },
  ],
  events: [
    {
      when: "A person selects it, or takes that back",
      html: "input and change",
      react: "onCheckedChange",
    },
  ],
  states: [
    { name: "unselected", means: "It is not so" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: summary }] },
    { name: "focus", means: "Space changes it", do: [{ press: "Tab" }] },
    {
      name: "selected",
      means: "It is so: a tick on a fill",
      do: [{ focus: summary }, { press: "Space" }],
    },
    {
      name: "partly-selected",
      example: "states",
      means: "Some of what it stands for is selected, and some is not: a dash on a fill",
    },
    { name: "disabled", example: "disabled", means: "It cannot be changed now: a broken line" },
    {
      name: "invalid",
      example: "invalid",
      means: "It has to be selected, and an error says why: a thicker line",
    },
    {
      name: "invalid-focus",
      example: "invalid",
      means: "It has to be selected, and a person is here to do so",
      do: [{ press: "Tab" }],
    },
    {
      name: "corrected",
      example: "invalid",
      means: "It was selected: the error is gone",
      do: [{ focus: terms }, { press: "Space" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the checkbox", then: { focus: summary } },
    {
      keys: "Space",
      from: summary,
      does: "Selects it",
      then: {
        focus: summary,
        event: "input",
        tree: '- checkbox "Send me a weekly summary" [checked]',
      },
    },
    {
      keys: "Space",
      example: "states",
      from: { role: "checkbox", name: "First order" },
      does: "Takes the selection back",
      then: { event: "input", tree: '- checkbox "First order"' },
    },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  pointer: [
    {
      click: second,
      example: "states",
      does: "Selects it",
      then: { event: "input", tree: '- checkbox "Second order" [checked]' },
    },
  ],
  accessibility: [
    "Its name comes from the label of the field it is in. The label changes it too, so a finger can hit either.",
    "Say in the label what is so when it is selected: Send me a weekly summary. Never what is not: Do not send me email.",
    "A disabled checkbox is passed over by Tab, and some people never find it.",
  ],
  recommended: [
    "Alone, for one thing to agree to or to ask for, in a form that is then sent.",
    "In a choice group, when a person may pick several of a few things.",
    "Partly selected, for one that stands for a list when some of the list is selected.",
  ],
  mistakes: [
    "For something that takes effect at once. That is a switch.",
    "For one of several, where picking one gives up another. Those are radios.",
    "Selected from the start, for something a person has to agree to.",
  ],
  examples: {
    example: {
      shows: "One thing to ask for, with help",
      tree: `
- text: Send me a weekly summary
- checkbox "Send me a weekly summary"
- paragraph: It arrives on Monday mornings`,
    },
    states: {
      shows: "Partly selected, selected and not selected",
      tree: `
- text: All orders
- checkbox "All orders" [checked=mixed]
- text: First order
- checkbox "First order" [checked]
- text: Second order
- checkbox "Second order"`,
    },
    disabled: {
      shows: "The same three, when they cannot be changed",
      tree: `
- text: All orders
- checkbox "All orders" [checked=mixed] [disabled]
- text: First order
- checkbox "First order" [checked] [disabled]
- text: Second order
- checkbox "Second order" [disabled]`,
    },
    invalid: {
      shows: "A checkbox that has to be selected before the form is sent",
      tree: `
- text: I accept the terms
- checkbox "I accept the terms" [invalid] [required]
- alert: Accept the terms to go on
- button "Continue"`,
    },
  },
  text: {
    "Send me a weekly summary": {
      ar: "أرسلوا لي ملخصًا أسبوعيًا",
      ur: "مجھے ہفتہ وار خلاصہ بھیجیں",
      long: {
        en: "Send me a weekly summary of the orders, the payments and the messages of my shop",
        ar: "أرسلوا لي ملخصًا أسبوعيًا عن طلبات متجري ومدفوعاته ورسائله",
        ur: "مجھے میری دکان کے آرڈرز، ادائیگیوں اور پیغامات کا ہفتہ وار خلاصہ بھیجیں",
      },
    },
    "It arrives on Monday mornings": {
      ar: "يصل صباح كل يوم اثنين",
      ur: "یہ ہر پیر کی صبح پہنچتا ہے",
      long: {
        en: "It arrives on Monday mornings, at the email address of your account, until you ask us to stop",
        ar: "يصل صباح كل يوم اثنين إلى البريد الإلكتروني لحسابك، إلى أن تطلب منا التوقف",
        ur: "یہ ہر پیر کی صبح آپ کے اکاؤنٹ کے ای میل پتے پر پہنچتا ہے، جب تک آپ ہمیں روکنے کو نہ کہیں",
      },
    },
    "All orders": { ar: "كل الطلبات", ur: "تمام آرڈرز" },
    "First order": { ar: "الطلب الأول", ur: "پہلا آرڈر" },
    "Second order": { ar: "الطلب الثاني", ur: "دوسرا آرڈر" },
    "I accept the terms": { ar: "أوافق على الشروط", ur: "میں شرائط قبول کرتا ہوں" },
    "Accept the terms to go on": {
      ar: "وافق على الشروط للمتابعة",
      ur: "جاری رکھنے کے لیے شرائط قبول کریں",
    },
    Continue: { ar: "متابعة", ur: "جاری رکھیں" },
  },
} satisfies ComponentRecord;
