import type { ComponentRecord, Part } from "../../component-record.ts";

const actions: Part = { role: "button", name: "Bed actions" };
const rename: Part = { role: "menuitem", name: "Rename" };
const move: Part = { role: "menuitem", name: "Move" };
const mulch: Part = { role: "menuitem", name: "Mulch" };
const remove: Part = { role: "menuitem", name: "Delete" };

const open = `
- button "Bed actions" [expanded]
- menu "Bed actions":
  - menuitem "Rename"
  - menuitem "Move"
  - menuitem "Mulch"
  - separator
  - menuitem "Delete"`;

const opened = [{ click: actions }];

export default {
  category: "Navigation",
  use: "Gives a few actions on one thing, in a list that opens from a button, so that they take no room until they are needed.",
  properties: [
    {
      name: "trigger",
      type: "ReactElement",
      use: "The button that opens it. Its name is the menu's name too",
      html: 'A button whose popovertarget is the menu\'s id, with aria-haspopup="menu" and aria-expanded="false"',
    },
    {
      name: "children",
      type: "ReactNode",
      use: "MenuItem for each action, and MenuSeparator between groups of them",
      html: 'Buttons with role="menuitem", tabindex="-1" and class="ink-menu-item", and hr role="separator" class="ink-menu-separator", in a div popover role="menu" class="ink-menu" named by the button\'s id',
    },
    {
      name: "variant",
      type: '"destructive"',
      use: "On a MenuItem that deletes something",
      html: 'data-variant="destructive" on the item',
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-menu",
    },
  ],
  events: [
    {
      when: "An item is chosen, which closes the menu",
      html: "click on the item",
      react: "onClick on the MenuItem",
    },
    {
      when: "It has opened or closed",
      html: "toggle on the menu, whose newState says which",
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
    { name: "open", means: "Open under its button, at its first item", do: opened },
    {
      name: "focus",
      means: "The keyboard is on the button that opens it",
      do: [{ press: "Tab" }],
    },
    {
      name: "hover",
      means: "The pointer is over the button that opens it",
      do: [{ hover: { role: "button", name: "Bed actions" } }],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      from: actions,
      does: "Opens it, at its first item",
      then: { focus: rename, tree: open },
    },
    {
      keys: "ArrowDown",
      from: actions,
      does: "Opens it, at its first item",
      then: { focus: rename },
    },
    {
      keys: "ArrowUp",
      from: actions,
      does: "Opens it, at its last item",
      then: { focus: remove },
    },
    {
      keys: "ArrowDown",
      after: opened,
      from: rename,
      does: "Moves to the next item",
      then: { focus: move },
    },
    {
      keys: "ArrowUp",
      after: opened,
      from: rename,
      does: "Moves from the first item to the last",
      then: { focus: remove },
    },
    {
      keys: "End",
      after: opened,
      from: rename,
      does: "Moves to the last item",
      then: { focus: remove },
    },
    {
      keys: "Home",
      after: opened,
      from: remove,
      does: "Moves to the first item",
      then: { focus: rename },
    },
    {
      keys: "m",
      after: opened,
      from: rename,
      does: "Moves to the next item that starts with what is typed",
      then: { focus: move },
    },
    {
      keys: "m",
      after: [...opened, { press: "m" }],
      from: move,
      does: "Typed again, moves on to the next item that starts so",
      then: { focus: mulch },
    },
    {
      keys: "Escape",
      after: opened,
      from: move,
      does: "Closes it, and gives the focus back to its button",
      then: { focus: actions, tree: `- button "Bed actions"` },
    },
    {
      keys: "Tab",
      after: opened,
      from: move,
      does: "Closes it, and gives the focus back to its button",
      then: { focus: actions },
    },
    {
      keys: "Enter",
      after: opened,
      from: move,
      does: "Chooses the item, closes the menu and gives the focus back to its button",
      then: { focus: actions, event: "click" },
    },
  ],
  pointer: [
    {
      click: mulch,
      after: opened,
      does: "Chooses the item, and closes the menu",
      then: { focus: actions, tree: `- button "Bed actions"` },
    },
  ],
  accessibility: [
    "Name its button for what the actions act on. The button's name is the menu's name too.",
    "Only actions go in it. A link that goes somewhere else belongs in the navigation.",
    "Start each item with a different word where you can, so that typing finds it.",
  ],
  recommended: [
    "Actions on one row of a list or one card, which would crowd it as buttons.",
    "The More item of the dock, for the sections that do not fit it.",
  ],
  mistakes: [
    "A menu of one item. Show the button itself.",
    "The main action of a page in a menu. Give it a button that is always there.",
    "A menu that opens another menu. Two short ones, or a page, are easier to use.",
  ],
  examples: {
    example: { shows: "A menu of actions on a bed", tree: `- button "Bed actions"` },
  },
  text: {
    "Bed actions": {
      ar: "إجراءات الحوض",
      ur: "کیاری کے کام",
      long: {
        en: "Everything that can be done to this bed",
        ar: "كل ما يمكن فعله بهذا الحوض",
        ur: "اس کیاری کے ساتھ کیا جا سکنے والا ہر کام",
      },
    },
    Rename: { ar: "إعادة تسمية", ur: "نام بدلیں" },
    Move: { ar: "نقل", ur: "منتقل کریں" },
    Mulch: { ar: "تغطية بالقش", ur: "ملچ ڈالیں" },
    Delete: { ar: "حذف", ur: "حذف کریں" },
  },
} satisfies ComponentRecord;
