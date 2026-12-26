import type { ComponentRecord, Part } from "../../component-record.ts";

const orders: Part = { role: "switch", name: "Take new orders" };
const twoStep: Part = { role: "switch", name: "Sign in with two steps" };

export default {
  category: "Forms",
  featured: 2,
  use: "Turns something on or off. It takes effect at once, with nothing to send.",
  properties: [
    {
      name: "name",
      type: "string",
      use: "What a form calls it. It sends a switch that is on, and nothing for one that is off",
      html: 'name="open"',
    },
    {
      name: "value",
      type: "string",
      default: '"on"',
      use: "What a form sends while it is on",
      html: 'value="yes"',
    },
    {
      name: "defaultChecked",
      type: "boolean",
      default: "false",
      use: "It is on to begin with",
      html: "checked",
    },
    {
      name: "checked",
      type: "boolean",
      use: "Whether it is on, when the app keeps that itself",
      html: "the checked property, in a script",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "It cannot be changed now, and is not sent with a form",
      html: "disabled",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the switch's",
      html: "class, after ink-switch",
    },
  ],
  events: [
    {
      when: "A person turns it on or off",
      html: "input and change",
      react: "onCheckedChange",
    },
  ],
  states: [
    { name: "off", means: "A round part at the start of the track, which has no fill" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: orders }] },
    { name: "focus", means: "Space changes it", do: [{ press: "Tab" }] },
    {
      name: "on",
      means: "The round part is at the end of the track, which is filled",
      do: [{ focus: orders }, { press: "Space" }],
    },
    { name: "disabled", example: "disabled", means: "It cannot be changed now: a broken line" },
    {
      name: "invalid",
      example: "invalid",
      means: "It cannot stay as it is, and an error says why: a thicker line",
    },
    {
      name: "invalid-focus",
      example: "invalid",
      means: "It cannot stay as it is, and a person is here to change it",
      do: [{ press: "Tab" }],
    },
    {
      name: "corrected",
      example: "invalid",
      means: "It was turned on: the error is gone",
      do: [{ focus: twoStep }, { press: "Space" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the switch", then: { focus: orders } },
    {
      keys: "Space",
      from: orders,
      does: "Turns it on",
      then: { focus: orders, event: "input", tree: '- switch "Take new orders" [checked]' },
    },
    {
      keys: "Space",
      example: "states",
      from: { role: "switch", name: "Play a sound" },
      does: "Turns it off",
      then: { event: "input", tree: '- switch "Play a sound"' },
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
      click: orders,
      does: "Turns it on",
      then: { event: "input", tree: '- switch "Take new orders" [checked]' },
    },
  ],
  accessibility: [
    "Its name comes from the label of the field it is in. The label turns it on and off too, so a finger can hit either.",
    "The label says what is on, and stays the same whether it is on or off. A screen reader says which.",
    "When what it changes fails to be saved, turn it back and say so.",
  ],
  recommended: [
    "For a setting that takes effect at once, such as whether a shop takes orders.",
    "Help that says what happens while it is on.",
  ],
  mistakes: [
    "In a form with a button that sends it. A person cannot tell whether it has taken effect: use a checkbox.",
    "The words On and Off beside it, which then have to be translated and kept in step.",
    "A label that is a question, or that changes with the switch.",
  ],
  examples: {
    example: {
      shows: "A setting, with help",
      tree: `
- text: Take new orders
- switch "Take new orders"
- paragraph: Customers can order while this is on`,
    },
    states: {
      shows: "On and off",
      tree: `
- text: Play a sound
- switch "Play a sound" [checked]
- text: Tell my phone
- switch "Tell my phone"`,
    },
    disabled: {
      shows: "On and off, when they cannot be changed",
      tree: `
- text: Play a sound
- switch "Play a sound" [checked] [disabled]
- text: Tell my phone
- switch "Tell my phone" [disabled]`,
    },
    invalid: {
      shows: "A setting that something else needs",
      tree: `
- text: Sign in with two steps
- switch "Sign in with two steps" [invalid]
- alert: Turn this on before you invite anyone`,
    },
  },
  text: {
    "Take new orders": {
      ar: "استقبال طلبات جديدة",
      ur: "نئے آرڈر لیں",
      long: {
        en: "Take new orders from customers in every country that we deliver to",
        ar: "استقبال طلبات جديدة من العملاء في كل بلد نوصل إليه",
        ur: "ہر اس ملک کے گاہکوں سے نئے آرڈر لیں جہاں ہم ترسیل کرتے ہیں",
      },
    },
    "Customers can order while this is on": {
      ar: "يمكن للعملاء الطلب ما دام هذا مفعّلًا",
      ur: "جب تک یہ آن ہے گاہک آرڈر کر سکتے ہیں",
      long: {
        en: "Customers can order while this is on. When it is off, they see when the shop opens again",
        ar: "يمكن للعملاء الطلب ما دام هذا مفعّلًا. وعند إيقافه يرون موعد فتح المتجر من جديد",
        ur: "جب تک یہ آن ہے گاہک آرڈر کر سکتے ہیں۔ بند ہونے پر وہ دیکھتے ہیں کہ دکان دوبارہ کب کھلے گی",
      },
    },
    "Play a sound": { ar: "تشغيل صوت", ur: "آواز چلائیں" },
    "Tell my phone": { ar: "إشعار هاتفي", ur: "میرے فون کو بتائیں" },
    "Sign in with two steps": { ar: "تسجيل الدخول بخطوتين", ur: "دو مراحل میں سائن ان" },
    "Turn this on before you invite anyone": {
      ar: "فعّل هذا قبل أن تدعو أي شخص",
      ur: "کسی کو مدعو کرنے سے پہلے اسے آن کریں",
    },
  },
} satisfies ComponentRecord;
