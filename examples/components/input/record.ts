import type { ComponentRecord, Part } from "../../component-record.ts";

const city: Part = { role: "textbox", name: "Delivery city" };
const order: Part = { role: "textbox", name: "Order number" };

export default {
  category: "Forms",
  featured: 4,
  use: "Takes one line of text, such as a name, an email address or a password.",
  properties: [
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "Its height: 32px, 36px or 44px",
      html: 'data-size="comfortable"',
    },
    {
      name: "type",
      type: "string",
      default: '"text"',
      use: "What is asked for, so that a phone shows the right keys and the browser can check it",
      html: 'type="email"',
    },
    {
      name: "autoComplete",
      type: "string",
      use: "Lets the browser fill in what it knows about the person",
      html: 'autocomplete="email"',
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
      use: "Classes of the app's own, which win over the input's",
      html: "class, after ink-input",
    },
  ],
  events: [
    { when: "A person types, pastes or clears", html: "input", react: "onChange" },
    { when: "A person leaves it", html: "blur", react: "onBlur" },
  ],
  states: [
    { name: "rest", means: "Ready to be filled in. The text in it is only a hint" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: city }] },
    { name: "focus", means: "What is typed goes here", do: [{ press: "Tab" }] },
    {
      name: "long-value",
      example: "long-value",
      means: "The value is longer than the input, and is cut off until a person moves through it",
    },
    { name: "invalid", example: "invalid", means: "Its value is wrong, and an error says why" },
    {
      name: "invalid-focus",
      example: "invalid",
      means: "Its value is wrong, and a person is here to correct it",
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
    { keys: "Tab", does: "Moves to the input", then: { focus: city } },
    { keys: "a", from: city, does: "Types it", then: { event: "input" } },
    {
      keys: "Tab",
      example: "read-only",
      does: "Moves to an input that can only be read",
      then: { focus: order },
    },
    {
      keys: "Tab",
      example: "disabled",
      does: "Passes over what is disabled",
      then: { focus: "nothing" },
    },
  ],
  pointer: [{ click: city, does: "Puts the cursor in it", then: { focus: city } }],
  accessibility: [
    "Its name comes from the label of the field it is in.",
    "A compact or default input is less tall than a finger needs. The label above it makes up for that, so keep the label there.",
    "A disabled input is passed over by Tab, and some people never find it. One that has something to say is read-only.",
  ],
  recommended: [
    "The comfortable size in a form, and the compact one in a toolbar or a dense table.",
    "A type and an autocomplete, for anything the browser may know already.",
  ],
  mistakes: [
    "A placeholder that holds what a person needs to know. It is gone once they type: use the field's help.",
    "A width that says nothing about the answer. A postcode in an input as wide as an address looks like a mistake.",
  ],
  examples: {
    example: {
      shows: "One line of text",
      tree: `
- text: Delivery city
- textbox "Delivery city":
  - /placeholder: Town or city`,
    },
    sizes: {
      shows: "The three heights",
      tree: `
- text: Compact
- textbox "Compact": Morven Pottery
- text: Default
- textbox "Default": Morven Pottery
- text: Comfortable
- textbox "Comfortable": Morven Pottery`,
    },
    "long-value": {
      shows: "A value that is longer than the input on a phone",
      tree: `
- text: Delivery city
- textbox "Delivery city": Llanfairpwllgwyngyll by the old harbour, second street after the bridge`,
    },
    invalid: {
      shows: "A value that has to be corrected",
      tree: `
- text: Delivery city
- textbox "Delivery city" [invalid]
- alert: Enter a city that we deliver to`,
    },
    disabled: {
      shows: "An input that cannot be used now",
      tree: `
- text: Delivery city
- textbox "Delivery city" [disabled]: Inverness`,
    },
    "read-only": {
      shows: "A value that cannot be changed here",
      tree: `
- text: Order number
- textbox "Order number": 41-7702`,
    },
  },
  text: {
    "Delivery city": {
      ar: "مدينة التوصيل",
      ur: "ترسیل کا شہر",
      long: {
        en: "The town or city where we should deliver your order",
        ar: "البلدة أو المدينة التي ينبغي أن نوصل إليها طلبك",
        ur: "وہ قصبہ یا شہر جہاں ہم آپ کا آرڈر پہنچائیں",
      },
    },
    "Town or city": { ar: "البلدة أو المدينة", ur: "قصبہ یا شہر" },
    "Enter a city that we deliver to": {
      ar: "أدخل مدينة نوصل إليها",
      ur: "ایسا شہر درج کریں جہاں ہم ترسیل کرتے ہیں",
    },
    "Order number": { ar: "رقم الطلب", ur: "آرڈر نمبر" },
    Compact: { ar: "مضغوط", ur: "مختصر" },
    Default: { ar: "افتراضي", ur: "معمول کا" },
    Comfortable: { ar: "مريح", ur: "کشادہ" },
  },
} satisfies ComponentRecord;
