import type { ComponentRecord, Part } from "../../component-record.ts";

const block: Part = { role: "region", name: "Install command" };
const copy: Part = { role: "button", name: "Copy command" };

export default {
  category: "Content",
  use: "Shows lines of code, such as a command or a file, to read and copy as they are.",
  properties: [
    {
      name: "children",
      type: "string",
      use: "The code, exactly as it is to be copied",
      html: "the content of a code element, in a pre element with the class ink-code-block's first child",
    },
    {
      name: "label",
      type: "string",
      use: "What a screen reader calls it, such as Install command, in the page's language",
      html: 'aria-label, on the pre element, with role="region" and tabindex="0"',
    },
    {
      name: "copyLabel",
      type: "string",
      use: "The name of its copy button. Without it, there is none",
      html: "a copy button after the pre element, whose data-copy-from names the pre element's id",
    },
    {
      name: "copiedLabel",
      type: "string",
      default: '"Copied"',
      use: "What a screen reader hears once it has copied, in the page's language",
      html: "data-copied-label, on the copy button",
    },
    {
      name: "failedLabel",
      type: "string",
      default: '"Could not copy. Select the text to copy it"',
      use: "What it hears when the browser would not copy",
      html: "data-failed-label, on the copy button",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the block's",
      html: "class, after ink-code-block",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "The code, with its copy button at the end" },
    { name: "focus", means: "The keyboard is on the code, to scroll it", do: [{ focus: block }] },
    {
      name: "copied",
      kind: "success",
      means: "It has just copied, and shows a tick",
      do: [{ click: copy }],
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Goes to the code, so that the arrow keys scroll a long line",
      then: { focus: block },
    },
    {
      keys: "Tab",
      from: block,
      does: "Goes on to its copy button",
      then: { focus: copy },
    },
  ],
  accessibility: [
    "It runs from left to right in every language, so an Arabic or Urdu page needs nothing more.",
    "A long line scrolls inside it, and never widens the page. The keyboard reaches it to scroll, so it needs a label that says what it holds.",
    "The copy button says whether it copied. Where a browser cannot copy, the code can still be selected.",
  ],
  recommended: ["For a command, a setting or a file that a person copies into another place."],
  mistakes: [
    "A value in a sentence. That is code.",
    "Code a person only has to look at, not use, such as a long log. Link to it instead.",
  ],
  examples: {
    example: {
      shows: "A command to install InkFrame, with a button that copies it",
      tree: `
- region "Install command":
  - code: pnpm add @ezolu/inkframe
- button "Copy command"`,
    },
  },
  text: {
    "Install command": { ar: "أمر التثبيت", ur: "انسٹال کرنے کی کمانڈ" },
    "Copy command": { ar: "انسخ الأمر", ur: "کمانڈ کاپی کریں" },
    "pnpm add @ezolu/inkframe": {
      ar: "pnpm add @ezolu/inkframe",
      ur: "pnpm add @ezolu/inkframe",
      long: {
        en: "pnpm add @ezolu/inkframe @ezolu/inkframe-react --save-exact --filter=./apps/the-longest-name-an-app-could-have",
        ar: "pnpm add @ezolu/inkframe @ezolu/inkframe-react --save-exact --filter=./apps/the-longest-name-an-app-could-have",
        ur: "pnpm add @ezolu/inkframe @ezolu/inkframe-react --save-exact --filter=./apps/the-longest-name-an-app-could-have",
      },
    },
  },
} satisfies ComponentRecord;
