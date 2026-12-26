import type { ComponentRecord, Part } from "../../component-record.ts";

const water: Part = { role: "button", name: "Water now" };

const shown = `
- button "Water now"
- tooltip "Waters every bed for ten minutes"`;

export default {
  category: "Overlays",
  use: "Says a little more about a control, over it, while the pointer or the keyboard is on it.",
  properties: [
    {
      name: "content",
      type: "ReactNode",
      use: "What it says, in a few words. It is read out after the control's name, so it never holds what a person must know",
      html: 'A div popover="manual" role="tooltip" class="ink-tooltip", whose id the control names in aria-describedby',
    },
    {
      name: "children",
      type: "ReactElement",
      use: "The control it explains, which keeps a name of its own",
      html: "The control, with aria-describedby",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-tooltip",
    },
  ],
  events: [],
  variables: {
    "--ink-anchor-x":
      "Where it stands across the page, set by its script beside the button that opens it",
    "--ink-anchor-y":
      "Where it stands down the page, set by its script beside the button that opens it",
  },
  states: [
    { name: "rest", means: "Hidden: the control alone" },
    { name: "shown", means: "Shown over the control under the pointer", do: [{ hover: water }] },
    {
      name: "focus",
      means: "The keyboard is on the control, and the tooltip shows",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Shows it when the keyboard reaches the control",
      then: { focus: water, tree: shown },
    },
    {
      keys: "Escape",
      after: [{ press: "Tab" }],
      from: water,
      does: "Hides it, and the focus stays on the control",
      then: { focus: water, tree: `- button "Water now"` },
    },
  ],
  accessibility: [
    "The control has a name of its own, and the tooltip only adds to it. A touch screen never shows it.",
    "It stays while the pointer moves onto it, and Escape hides it.",
    "Put nothing in it that can be clicked. Use a popover.",
  ],
  recommended: [
    "What an icon button does, in more words than its name.",
    "A shortcut for a control, such as Ctrl+S.",
  ],
  mistakes: [
    "The only name of an icon button. Give it aria-label too.",
    "Something a person must know to go on, such as a rule for a password. Show it on the page.",
  ],
  examples: {
    example: { shows: "A tooltip over an icon button", tree: `- button "Water now"` },
  },
  text: {
    "Water now": { ar: "اسقِ الآن", ur: "ابھی پانی دیں" },
    "Waters every bed for ten minutes": {
      ar: "يسقي كل حوض لمدة عشر دقائق",
      ur: "ہر کیاری کو دس منٹ تک پانی دیتا ہے",
      long: {
        en: "Waters every bed in the garden for ten minutes, whatever the timer says",
        ar: "يسقي كل حوض في الحديقة لمدة عشر دقائق، مهما قال المؤقت",
        ur: "باغ کی ہر کیاری کو دس منٹ تک پانی دیتا ہے، ٹائمر جو بھی کہے",
      },
    },
  },
} satisfies ComponentRecord;
