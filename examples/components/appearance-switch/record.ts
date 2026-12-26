import type { ComponentRecord, Part } from "../../component-record.ts";

const option = (name: string): Part => ({ role: "radio", name });
const system = option("System");

export default {
  category: "Utilities",
  use: "Lets a person see the whole app in Light, in Dark, or as their system has it.",
  properties: [
    {
      name: "labels",
      type: "{ light: string; dark: string; system: string }",
      default: '{ light: "Light", dark: "Dark", system: "System" }',
      use: "The text of each option, in the page's language",
      html: "the text of each label",
    },
    {
      name: "aria-label",
      type: "string",
      default: '"Appearance"',
      use: "The name of the switch, in the page's language",
      html: "aria-label",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the switch's",
      html: "class, after ink-appearance-switch",
    },
  ],
  events: [{ when: "A person chooses another option", html: "change" }],
  states: [
    { name: "rest", means: "The filled option is the choice: System, until a person makes one" },
    {
      name: "hover",
      means: "The pointer is over an option that is not the choice",
      do: [{ hover: option("Light") }],
    },
    { name: "focus", means: "The keyboard is on the choice", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the option that is the choice", then: { focus: system } },
    {
      keys: "ArrowLeft",
      from: system,
      does: "Chooses the option before it, as ArrowUp does",
      then: { focus: option("Dark"), event: "change", tree: '- radio "Dark" [checked]' },
    },
    {
      keys: "ArrowUp",
      from: system,
      does: "Chooses the option before it",
      then: { focus: option("Dark"), event: "change", tree: '- radio "Dark" [checked]' },
    },
    {
      keys: "ArrowRight",
      from: option("Light"),
      does: "Chooses the option after it, as ArrowDown does",
      then: { focus: option("Dark"), event: "change", tree: '- radio "Dark" [checked]' },
    },
    {
      keys: "ArrowDown",
      from: option("Light"),
      does: "Chooses the option after it",
      then: { focus: option("Dark"), event: "change", tree: '- radio "Dark" [checked]' },
    },
  ],
  pointer: [
    {
      click: option("Dark"),
      does: "Chooses it, and the page changes at once",
      then: { event: "change", tree: '- radio "Dark" [checked]' },
    },
  ],
  accessibility: [
    "The options are the browser's own radios, in HTML and in React. From right to left, the left arrow goes to the next option and the right one to the one before, in every browser. Up and down are the same everywhere.",
    "The name says what is chosen here, since the options alone do not.",
    "A finger can hit each option within 44px, though the switch is 36px tall. Keep other controls out of that area.",
  ],
  recommended: [
    "Once in an app, with the other settings that are about one person.",
    "With appearance-head.js in every page, so that a saved choice is there before the first paint.",
  ],
  mistakes: [
    "A switch of two options. A person who has tried one could not go back to what their system has.",
    "The HTML switch without its script. It stays hidden, since it would do nothing.",
  ],
  examples: {
    example: {
      shows: "The switch before a person has chosen",
      tree: `
- radiogroup "Appearance":
  - radio "Light"
  - text: Light
  - radio "Dark"
  - text: Dark
  - radio "System" [checked]
  - text: System`,
    },
  },
  text: {
    Appearance: { ar: "المظهر", ur: "ظاہری شکل" },
    Light: { ar: "فاتح", ur: "روشن" },
    Dark: { ar: "داكن", ur: "تاریک" },
    System: {
      ar: "النظام",
      ur: "سسٹم",
      long: {
        en: "Same as this device",
        ar: "مثل إعدادات هذا الجهاز",
        ur: "اس ڈیوائس کی ترتیب کے مطابق",
      },
    },
  },
} satisfies ComponentRecord;
