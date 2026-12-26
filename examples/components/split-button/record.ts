import type { ComponentRecord, Part } from "../../component-record.ts";

const save: Part = { role: "button", name: "Save" };
const more: Part = { role: "button", name: "More ways to save" };
const copy: Part = { role: "menuitem", name: "Save as a copy" };
const template: Part = { role: "menuitem", name: "Save as a template" };

const closed = `
- group "Saving":
  - button "Save"
  - button "More ways to save"`;

const open = `
- group "Saving":
  - button "Save"
  - button "More ways to save" [expanded]
- menu "More ways to save":
  - menuitem "Save as a copy"
  - menuitem "Save as a template"`;

export default {
  category: "Actions",
  use: "Does the usual thing with one half, and opens a menu of other ways to do it with the other.",
  properties: [
    {
      name: "aria-label",
      type: "string",
      use: "What the two halves are for, in the page's language. It has to have this, or aria-labelledby",
      html: 'aria-label on the div role="group" class="ink-button-group"',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "What the main half says, and does",
      html: "The first button of the group",
    },
    {
      name: "menuLabel",
      type: "string",
      use: "The name of the half that opens the menu, such as More ways to save",
      html: 'aria-label on the second button, an ink-icon-button with popovertarget, aria-haspopup="menu" and aria-expanded',
    },
    {
      name: "menu",
      type: "ReactNode",
      use: "MenuItem for each other way",
      html: 'A div popover role="menu" class="ink-menu" after the group, as the menu has it',
    },
    {
      name: "variant",
      type: '"primary" | "quiet" | "destructive"',
      default: '"primary"',
      use: "Of both halves",
      html: "data-variant on both buttons",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-split-button",
    },
  ],
  events: [
    { when: "The main half is pressed", html: "click on the first button", react: "onClick" },
    {
      when: "The menu has opened or closed",
      html: "toggle on the menu",
      react: "onOpenChange(open)",
    },
  ],
  states: [
    { name: "rest", means: "Both halves ready" },
    { name: "open", means: "The menu open under it", do: [{ click: more }] },
    { name: "focus", means: "The keyboard is on its usual action", do: [{ press: "Tab" }] },
    {
      name: "hover",
      means: "The pointer is over the half that opens the menu",
      do: [{ hover: { role: "button", name: "More ways to save" } }],
    },
    {
      name: "active",
      means: "The half that opens the menu is being pressed",
      do: [{ hold: { role: "button", name: "More ways to save" } }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the main half", then: { focus: save, tree: closed } },
    {
      keys: "Tab",
      from: save,
      does: "Moves to the half that opens the menu, on its own",
      then: { focus: more },
    },
    {
      keys: "Enter",
      from: more,
      does: "Opens the menu at its first item",
      then: { focus: copy, tree: open },
    },
    {
      keys: "ArrowDown",
      after: [{ click: more }],
      from: copy,
      does: "Moves to the next item",
      then: { focus: template },
    },
    {
      keys: "Escape",
      after: [{ click: more }],
      from: copy,
      does: "Closes the menu, and gives the focus back to its half",
      then: { focus: more },
    },
  ],
  pointer: [{ click: save, does: "Does the usual thing", then: { focus: save, event: "click" } }],
  accessibility: [
    "Give each half a name of its own: what the main one does, and that the other opens more ways.",
    "Name the group for both, such as Saving.",
  ],
  recommended: ["Saving, where most people save and a few save a copy or a template."],
  mistakes: [
    "A split button whose menu holds unrelated actions. Use a menu of its own.",
    "A split button whose main half does nothing. Use a menu.",
  ],
  examples: {
    example: { shows: "Save, with more ways to save", tree: closed },
  },
  text: {
    Saving: { ar: "الحفظ", ur: "محفوظ کرنا" },
    Save: {
      ar: "حفظ",
      ur: "محفوظ کریں",
      long: {
        en: "Save the plan of the garden",
        ar: "حفظ مخطط الحديقة",
        ur: "باغ کا نقشہ محفوظ کریں",
      },
    },
    "More ways to save": { ar: "طرق أخرى للحفظ", ur: "محفوظ کرنے کے اور طریقے" },
    "Save as a copy": { ar: "حفظ كنسخة", ur: "نقل کے طور پر محفوظ کریں" },
    "Save as a template": { ar: "حفظ كقالب", ur: "سانچے کے طور پر محفوظ کریں" },
  },
} satisfies ComponentRecord;
