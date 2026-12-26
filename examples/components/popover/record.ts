import type { ComponentRecord, Part } from "../../component-record.ts";

const watering: Part = { role: "button", name: "Watering" };

const open = `
- button "Watering" [expanded]
- dialog "Watering":
  - paragraph: Every bed is watered at six, for ten minutes.`;

export default {
  category: "Overlays",
  use: "Shows a little more about something beside the button that opens it, while the page goes on being used.",
  properties: [
    {
      name: "trigger",
      type: "ReactElement",
      use: "The button that opens and closes it. Its name is the popover's name too",
      html: 'A button whose popovertarget is the popover\'s id, with aria-haspopup="dialog" and aria-expanded="false"',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "What it says, short. A form or a long text needs a dialog or a page",
      html: 'Inside a div popover role="dialog" with class="ink-popover", named by aria-labelledby with the button\'s id',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-popover",
    },
  ],
  events: [
    {
      when: "It has opened or closed",
      html: "toggle on the popover, whose newState says which",
      react: "onOpenChange(open)",
    },
  ],
  variables: {
    "--ink-anchor-x":
      "Where it stands across the page, set by its script beside the button that opens it",
    "--ink-anchor-y":
      "Where it stands down the page, set by its script beside the button that opens it",
    "--ink-page-ring":
      "The page's focus ring, which it keeps even when its markup sits in the sidebar or the top bar",
    "--ink-page-secondary": "The page's colour of a quiet button, which it keeps",
    "--ink-page-secondary-hover":
      "The page's colour of a quiet button under the pointer, which it keeps",
    "--ink-page-secondary-active":
      "The page's colour of a quiet button while it is pressed, which it keeps",
    "--ink-page-secondary-foreground":
      "The page's colour of a quiet button's label, which it keeps",
  },
  states: [
    { name: "rest", means: "Closed: the button that opens it" },
    { name: "open", means: "Open under its button", do: [{ click: watering }] },
    {
      name: "focus",
      means: "The keyboard is on the button that opens it",
      do: [{ press: "Tab" }],
    },
    {
      name: "hover",
      means: "The pointer is over the button that opens it",
      do: [{ hover: { role: "button", name: "Watering" } }],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      from: watering,
      does: "Opens it beside the button, which says it is open",
      then: { focus: watering, tree: open },
    },
    {
      keys: "Escape",
      after: [{ click: watering }],
      from: watering,
      does: "Closes it, and the focus stays on the button",
      then: { focus: watering, tree: `- button "Watering"` },
    },
  ],
  pointer: [
    {
      click: watering,
      does: "Opens it beside the button",
      then: { tree: open },
    },
  ],
  accessibility: [
    "Open it from a button, and keep that button's name short: it names the popover too.",
    "What is in it comes after the button for Tab, so put nothing in it that the page needs.",
  ],
  recommended: [
    "A short note about a setting, read beside it.",
    "A few settings that change something on the page at once, such as a filter.",
  ],
  mistakes: [
    "A popover that opens by itself. A person asks for it.",
    "A form that must be finished before going on. Use a dialog.",
  ],
  examples: {
    example: { shows: "A popover with a short note", tree: `- button "Watering"` },
  },
  text: {
    Watering: { ar: "الري", ur: "آبپاشی" },
    "Every bed is watered at six, for ten minutes.": {
      ar: "يُروى كل حوض في السادسة، لمدة عشر دقائق.",
      ur: "ہر کیاری کو چھ بجے دس منٹ تک پانی دیا جاتا ہے۔",
      long: {
        en: "Every bed in the garden is watered at six in the morning, for ten minutes, unless it rained in the night.",
        ar: "يُروى كل حوض في الحديقة في السادسة صباحًا لمدة عشر دقائق، إلا إذا أمطرت في الليل.",
        ur: "باغ کی ہر کیاری کو صبح چھ بجے دس منٹ تک پانی دیا جاتا ہے، سوائے اس کے کہ رات کو بارش ہوئی ہو۔",
      },
    },
  },
} satisfies ComponentRecord;
