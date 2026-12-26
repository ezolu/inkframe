import type { ComponentRecord, Part } from "../../component-record.ts";

const radio = (name: string): Part => ({ role: "radio", name });
const checkbox = (name: string): Part => ({ role: "checkbox", name });
const door = radio("To your door");
const shop = radio("To a shop near you");
const submit: Part = { role: "button", name: "Continue" };

export default {
  category: "Forms",
  use: "Gives several choices one label, one help and one error. In React it is RadioGroup, where a person picks one, or CheckboxGroup, where they pick as many as they like.",
  properties: [
    {
      name: "label",
      type: "ReactNode",
      use: "What the choices are about. On a Choice, the choice itself",
      html: "a legend with the class ink-field-label, first in the fieldset. In a choice, a label with that class, first too",
    },
    {
      name: "help",
      type: "ReactNode",
      use: "What a person needs to know before they choose. On a Choice, what is special about it",
      html: "an element with the class ink-field-help, after the legend, and its id in the fieldset's aria-describedby. In a choice, after the control, and its id in that of the control",
    },
    {
      name: "error",
      type: "ReactNode",
      use: "What the app found wrong. The app takes it away when the value changes",
      html: 'an element with the class ink-field-error and role="alert", last in the fieldset, and its id in the fieldset\'s aria-describedby. aria-invalid="true" goes on the fieldset of radios, and on each checkbox. The field\'s script takes it away',
    },
    {
      name: "messages",
      type: "Partial<Record<FieldReason, string>>",
      default: "the browser's own words",
      use: "What to say for each reason the browser finds, such as valueMissing",
      html: "data-value-missing and so on, on the fieldset",
    },
    {
      name: "name",
      type: "string",
      use: "What the form calls what is picked",
      html: "name, the same on each radio or checkbox",
    },
    {
      name: "defaultValue",
      type: "string, or string[] for checkboxes",
      use: "The value that is picked to begin with, or the values",
      html: "checked, on each that is",
    },
    {
      name: "value",
      type: "string, or string[] for checkboxes",
      use: "What is picked, when the app keeps that itself",
      html: "the checked property of each, in a script",
    },
    {
      name: "required",
      type: "boolean",
      default: "false",
      use: "One has to be picked. For radios alone",
      html: 'required, on each radio, and aria-required="true" on the fieldset',
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "None can be picked now. On a Choice, that one cannot",
      html: "disabled, on the fieldset or on one control",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "A Choice for each, which holds a Radio or a Checkbox",
      html: "an element with the class ink-choice for each",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the group's",
      html: "class, after ink-field or ink-choice",
    },
  ],
  events: [
    {
      when: "What is picked changes",
      html: "input and change, which bubble to the fieldset",
      react: "onValueChange",
    },
  ],
  states: [
    { name: "rest", means: "Each choice is 44px from the next, so that a finger hits one alone" },
    {
      name: "disabled",
      example: "disabled",
      means: "None of them can be picked now",
    },
    {
      name: "invalid",
      example: "form",
      means: "What is picked will not do: an error at the end, and a thicker line on each choice",
    },
    {
      name: "corrected",
      example: "form",
      means: "Any of the choices takes the error away from them all",
      do: [{ focus: checkbox("Late payments") }, { press: "Space" }],
    },
    {
      name: "sent-too-early",
      kind: "error",
      example: "form",
      means: "The group says that one has to be picked, and the first has the focus",
      do: [{ focus: submit }, { press: "Enter" }],
    },
    { name: "focus", means: "The keyboard is on the chosen one", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the radio that is picked", then: { focus: door } },
    {
      keys: "ArrowDown",
      from: door,
      does: "Moves to the next radio, and picks it",
      then: { focus: shop, event: "input", tree: '- radio "To a shop near you" [checked]' },
    },
    {
      keys: "Tab",
      example: "several",
      from: checkbox("New orders"),
      does: "Moves to the next checkbox",
      then: { focus: checkbox("Late payments") },
    },
    {
      keys: "Space",
      example: "several",
      from: checkbox("Low stock"),
      does: "Selects it beside the others",
      then: {
        event: "input",
        tree: `
- checkbox "New orders" [checked]
- text: Late payments
- checkbox "Late payments" [checked]
- text: Low stock
- checkbox "Low stock" [checked]`,
      },
    },
    {
      keys: "Enter",
      example: "form",
      from: submit,
      does: "Sends the form, or goes to the first group that stops it",
      then: { focus: door, tree: "- alert: Pick how we should send it" },
    },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "The label of the group is read out with the first choice a person comes to, and so are its help and its error. Each choice then has its own label and help.",
    "An error is read out when it appears, as a field's is.",
    "Each choice is its own line. Choices side by side are easy to miss, and it is hard to tell which label belongs to which.",
  ],
  recommended: [
    "Around every set of radios, and around checkboxes that answer one question.",
    "A label that asks the question, and choices that answer it.",
    "Help on a choice for what sets it apart, such as a price or a time.",
  ],
  mistakes: [
    "Choices without a label for the group. A person who hears To your door does not know what is asked.",
    "A rule that a browser does not know, such as at least one checkbox, left out of the error. The app checks it, and gives the group an error that says so.",
    'In HTML, a fieldset of radios without role="radiogroup", on which aria-invalid and aria-required are not allowed.',
  ],
  examples: {
    example: {
      shows: "One of three, with help for the group and for a choice",
      tree: `
- radiogroup "How should we send it?":
  - text: How should we send it?
  - paragraph: We pack every order by hand
  - text: To your door
  - radio "To your door" [checked]
  - paragraph: In two or three days
  - text: To a shop near you
  - radio "To a shop near you"
  - paragraph: In one or two days
  - text: You collect it
  - radio "You collect it"`,
    },
    several: {
      shows: "As many of three as a person likes",
      tree: `
- group "What should we tell you about?":
  - text: What should we tell you about? New orders
  - checkbox "New orders" [checked]
  - text: Late payments
  - checkbox "Late payments" [checked]
  - text: Low stock
  - checkbox "Low stock"
  - paragraph: You say how low, for each product`,
    },
    disabled: {
      shows: "Choices that cannot be picked now",
      tree: `
- radiogroup "How should we send it?":
  - text: How should we send it? To your door
  - radio "To your door" [checked] [disabled]
  - text: To a shop near you
  - radio "To a shop near you" [disabled]`,
    },
    form: {
      shows: "A form with a group that has to be answered, and one that a server turned down",
      tree: `
- radiogroup "How should we send it?" [required]:
  - text: How should we send it? To your door
  - radio "To your door"
  - text: To a shop near you
  - radio "To a shop near you"
- group "What should we tell you about?":
  - text: What should we tell you about? New orders
  - checkbox "New orders" [invalid]
  - text: Late payments
  - checkbox "Late payments" [invalid]
  - alert: Pick at least one
- button "Continue"`,
    },
  },
  text: {
    "How should we send it?": {
      ar: "كيف نرسله؟",
      ur: "ہم اسے کیسے بھیجیں؟",
      long: {
        en: "How should we send the bowls and the plates of this order to you?",
        ar: "كيف نرسل إليك أوعية هذا الطلب وأطباقه؟",
        ur: "ہم اس آرڈر کے پیالے اور پلیٹیں آپ کو کیسے بھیجیں؟",
      },
    },
    "We pack every order by hand": {
      ar: "نغلف كل طلب يدويًا",
      ur: "ہم ہر آرڈر ہاتھ سے پیک کرتے ہیں",
    },
    "To your door": { ar: "إلى باب منزلك", ur: "آپ کے دروازے تک" },
    "In two or three days": { ar: "خلال يومين أو ثلاثة", ur: "دو یا تین دن میں" },
    "To a shop near you": {
      ar: "إلى متجر قريب منك",
      ur: "آپ کے قریب کی دکان تک",
      long: {
        en: "To a shop near you that keeps it until you have time to come by",
        ar: "إلى متجر قريب منك يحتفظ به حتى يتسنى لك المرور",
        ur: "آپ کے قریب کی دکان تک، جو اسے آپ کے آنے تک سنبھال کر رکھتی ہے",
      },
    },
    "In one or two days": { ar: "خلال يوم أو يومين", ur: "ایک یا دو دن میں" },
    "You collect it": { ar: "تستلمه بنفسك", ur: "آپ خود لے جائیں" },
    "What should we tell you about?": {
      ar: "بماذا نخبرك؟",
      ur: "ہم آپ کو کس بارے میں بتائیں؟",
    },
    "New orders": { ar: "الطلبات الجديدة", ur: "نئے آرڈرز" },
    "Late payments": { ar: "المدفوعات المتأخرة", ur: "تاخیر شدہ ادائیگیاں" },
    "Low stock": { ar: "انخفاض المخزون", ur: "کم اسٹاک" },
    "You say how low, for each product": {
      ar: "أنت تحدد الحد لكل منتج",
      ur: "ہر پروڈکٹ کے لیے حد آپ بتاتے ہیں",
    },
    "Pick how we should send it": {
      ar: "اختر كيف نرسله",
      ur: "منتخب کریں کہ ہم اسے کیسے بھیجیں",
    },
    "Pick at least one": { ar: "اختر واحدًا على الأقل", ur: "کم از کم ایک منتخب کریں" },
    Continue: { ar: "متابعة", ur: "جاری رکھیں" },
  },
} satisfies ComponentRecord;
