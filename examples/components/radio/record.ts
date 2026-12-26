import type { ComponentRecord, Part } from "../../component-record.ts";

const matte: Part = { role: "radio", name: "Matte" };
const glossy: Part = { role: "radio", name: "Glossy" };

export default {
  category: "Forms",
  use: "Stands for one of several choices, of which a person picks one.",
  properties: [
    {
      name: "value",
      type: "string",
      use: "What the form sends when it is the one that is picked",
      html: 'value="matte"',
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      use: "It cannot be picked now, though the others can",
      html: "disabled",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the radio's",
      html: "class, after ink-radio",
    },
  ],
  events: [
    {
      when: "A person picks it",
      html: "input and change",
      react: "onValueChange, on the RadioGroup",
    },
  ],
  states: [
    { name: "unselected", means: "It is not the one that is picked" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: matte }] },
    { name: "focus", means: "Space picks it, and an arrow key the next", do: [{ press: "Tab" }] },
    { name: "selected", example: "selected", means: "It is the one: a dot on a fill" },
    { name: "disabled", example: "disabled", means: "It cannot be picked now: a broken line" },
    {
      name: "invalid",
      example: "invalid",
      means: "What is picked will not do, and an error of the group says why: thicker lines",
    },
    {
      name: "invalid-focus",
      example: "invalid",
      means: "What is picked will not do, and a person is here to change it",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the first radio, when none is picked", then: { focus: matte } },
    {
      keys: "Tab",
      example: "selected",
      does: "Moves to the radio that is picked",
      then: { focus: glossy },
    },
    {
      keys: "Space",
      from: matte,
      does: "Picks it",
      then: { event: "input", tree: '- radio "Matte" [checked]' },
    },
    {
      keys: "ArrowDown",
      from: matte,
      does: "Moves to the next radio, and picks it",
      then: { focus: glossy, event: "input", tree: '- radio "Glossy" [checked]' },
    },
    {
      keys: "ArrowUp",
      example: "selected",
      from: glossy,
      does: "Moves to the one before, and picks it",
      then: { focus: matte, event: "input", tree: '- radio "Matte" [checked]' },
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
      click: matte,
      example: "selected",
      does: "Picks it, and gives up the other",
      then: { event: "input", tree: '- radio "Matte" [checked]\n- text: Glossy\n- radio "Glossy"' },
    },
  ],
  accessibility: [
    "Its name comes from the label of the choice it is in. The label picks it too, so a finger can hit either.",
    "Radios with the same name are one stop of Tab. A person moves between them with the arrow keys.",
    "In a page that reads from right to left, the left arrow goes to the next radio. Safari's own radios do not turn round, so an HTML page needs the radio's script there. Up and down are the same everywhere.",
    "A disabled radio is passed over by Tab and by the arrow keys, so some people never find it.",
  ],
  recommended: [
    "In a choice group, for two to seven choices that a person should see side by side.",
    "With the likely answer picked from the start, when there is one.",
  ],
  mistakes: [
    "Alone. Once it is picked nothing can take it back: that is a checkbox.",
    "For a long list, such as countries. That is a select.",
    "In HTML, names that differ. Each radio is then a group of its own, and all of them can be picked.",
  ],
  examples: {
    example: {
      shows: "Two choices, with none picked yet",
      tree: `
- radiogroup "Glaze":
  - text: Glaze Matte
  - radio "Matte"
  - text: Glossy
  - radio "Glossy"`,
    },
    selected: {
      shows: "One of them picked",
      tree: `
- radiogroup "Glaze":
  - text: Glaze Matte
  - radio "Matte"
  - text: Glossy
  - radio "Glossy" [checked]`,
    },
    disabled: {
      shows: "Choices that cannot be picked now",
      tree: `
- radiogroup "Glaze":
  - text: Glaze Matte
  - radio "Matte" [disabled]
  - text: Glossy
  - radio "Glossy" [checked] [disabled]`,
    },
    "picked-disabled": {
      shows: "One that was picked and can no longer be, beside one that can",
      tree: `
- radiogroup "Glaze":
  - text: Glaze Matte
  - radio "Matte"
  - text: Glossy
  - radio "Glossy" [checked] [disabled]`,
    },
    invalid: {
      shows: "A choice that a server turned down",
      tree: `
- radiogroup "Glaze" [invalid]:
  - text: Glaze Matte
  - radio "Matte"
  - text: Glossy
  - radio "Glossy" [checked]
  - alert: We have no glossy glaze left`,
    },
  },
  text: {
    Glaze: { ar: "الطلاء الزجاجي", ur: "گلیز" },
    Matte: {
      ar: "مطفأ",
      ur: "میٹ",
      long: {
        en: "Matte, which feels like stone and does not shine in any light",
        ar: "مطفأ، ملمسه كالحجر ولا يلمع تحت أي ضوء",
        ur: "میٹ، جو پتھر جیسا محسوس ہوتا ہے اور کسی روشنی میں نہیں چمکتا",
      },
    },
    Glossy: { ar: "لامع", ur: "چمکدار" },
    "We have no glossy glaze left": {
      ar: "نفد لدينا الطلاء اللامع",
      ur: "ہمارے پاس چمکدار گلیز ختم ہو گئی ہے",
    },
  },
} satisfies ComponentRecord;
