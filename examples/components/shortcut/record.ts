import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Utilities",
  use: "Names keys to press together, as the person's own keyboard names them.",
  properties: [
    {
      name: "keys",
      type: "string",
      use: 'The keys, joined by +, such as "Mod+K". Mod is Command on Apple\'s computers and Control elsewhere, and Alt is Option there',
      html: "data-keys, on a kbd element with the class ink-shortcut. The script components/shortcut names the keys; what the kbd holds before, the keys of most computers, is what a page without the script shows",
    },
    {
      name: "onApple",
      type: "boolean",
      use: "Names the keys of Apple's computers, or of others, whatever the browser is on",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the shortcut's",
      html: "class, after ink-shortcut",
    },
  ],
  events: [],
  states: [{ name: "rest", means: "Each key drawn as a key, in a sentence" }],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes it by. It only names the keys",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "A screen reader says each key by its name, such as Command, and not its symbol, with plus between them.",
    "The keys run from left to right in every language, as they are printed on a keyboard.",
    "It only names the keys. The app has to make them work, and not take a key that a browser or screen reader needs.",
  ],
  recommended: ["Beside an action, in a menu or a tooltip, to teach a faster way to it."],
  mistakes: ["The only way to do something. There must also be a button or a link."],
  examples: {
    example: {
      shows: "The keys that open search",
      tree: `
- paragraph: To search, press Control + K`,
    },
  },
  text: {
    // Keys are named as on the keyboard, in every language.
    Ctrl: { ar: "Ctrl", ur: "Ctrl" },
    Control: { ar: "Control", ur: "Control" },
    K: { ar: "K", ur: "K" },
    "To search, press": {
      ar: "للبحث، اضغط",
      ur: "تلاش کرنے کے لیے دبائیں",
      long: {
        en: "To search every page, person and setting of the app at once, press",
        ar: "للبحث في كل صفحات التطبيق وأشخاصه وإعداداته معًا، اضغط",
        ur: "ایپ کے ہر صفحے، شخص اور ترتیب میں ایک ساتھ تلاش کرنے کے لیے دبائیں",
      },
    },
  },
} satisfies ComponentRecord;
