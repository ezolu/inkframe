import type { ComponentRecord, Part } from "../../component-record.ts";

const rename: Part = { role: "button", name: "Rename bed" };
const close: Part = { role: "button", name: "Close" };
const cancel: Part = { role: "button", name: "Cancel" };
const save: Part = { role: "button", name: "Save" };
const details: Part = { role: "button", name: "Bed details" };
const sown: Part = { role: "button", name: "What is sown" };
const remove: Part = { role: "button", name: "Delete bed" };
const keep: Part = { role: "button", name: "Keep bed" };

const renameOpen = `
- dialog "Rename bed":
  - heading "Rename bed" [level=2]
  - button "Close"
  - text: Name
  - textbox "Name": Bed 12
  - button "Cancel"
  - button "Save"`;

const deleteOpen = `
- dialog "Delete bed 12?":
  - heading "Delete bed 12?" [level=2]
  - paragraph: Its notes and plantings go with it.
  - button "Keep bed"
  - button "Delete"`;

export default {
  showcase: "Rename an item",
  category: "Overlays",
  featured: 7,
  use: "Asks for one task over the page, such as a choice, a confirmation or a short form, and brings the person back to where they were. A drawer and a bottom sheet are dialogs at a side or at the bottom.",
  properties: [
    {
      name: "open",
      type: "boolean",
      use: "Whether it is open, as the app keeps it",
      html: 'data-ink-opens with its id, on the button that opens it, or the script\'s openDialog(dialog, trigger) from "@ezolu/inkframe/components/dialog"',
    },
    {
      name: "title",
      type: "ReactNode",
      use: "Its heading, which is also its name",
      html: 'An h2 with class="ink-heading" in ink-dialog-header, whose id the dialog names in aria-labelledby',
    },
    {
      name: "closeLabel",
      type: "string",
      use: "The name of the close button, in the page's language. Without it there is none",
      html: 'A button type="submit" value="" formnovalidate in ink-dialog-header',
    },
    {
      name: "placement",
      type: '"center" | "start" | "end" | "bottom"',
      default: '"center"',
      use: "At the middle, as a drawer at the start or the end of the line, or as a bottom sheet",
      html: "data-placement",
    },
    {
      name: "requireChoice",
      type: "boolean",
      default: "false",
      use: "Escape does nothing, and the person has to choose one of the actions, as before something is deleted. Leave out closeLabel too",
      html: "data-ink-require-choice",
    },
    {
      name: "actions",
      type: "ReactNode",
      use: 'Its buttons, under what it says. One with type="submit" closes it, and gives its value',
      html: "ink-dialog-footer, at the end of its form",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-dialog",
    },
  ],
  events: [
    {
      when: "It has closed, by a button of its form, by its close button or by Escape",
      html: "close on the dialog, whose returnValue is the value of the button that closed it",
      react: "onOpenChange(false, returnValue)",
    },
  ],
  variables: {
    "--ink-dialog-motion": "How long it takes to come and go, and how it eases",
    "--ink-page-ring":
      "The page's focus ring, which a dialog keeps even when its markup sits in the sidebar or the top bar",
    "--ink-page-secondary": "The page's colour of a quiet button, which a dialog keeps",
    "--ink-page-secondary-hover":
      "The page's colour of a quiet button under the pointer, which a dialog keeps",
    "--ink-page-secondary-active":
      "The page's colour of a quiet button while it is pressed, which a dialog keeps",
    "--ink-page-secondary-foreground":
      "The page's colour of a quiet button's label, which a dialog keeps",
  },
  states: [
    { name: "rest", means: "Closed: the button that opens it" },
    { name: "open", means: "Open at the middle of the page", do: [{ click: rename }] },
    {
      name: "drawer",
      example: "drawer",
      means: "A drawer at the end of the line",
      do: [{ click: details }],
    },
    {
      name: "sheet",
      example: "sheet",
      size: "phone",
      means: "A bottom sheet on a phone",
      do: [{ click: sown }],
    },
    {
      name: "confirm",
      example: "confirm",
      means: "A choice has to be made before something is deleted",
      do: [{ click: remove }],
    },
    {
      name: "focus",
      means: "The keyboard is on the button that opens it",
      do: [{ press: "Tab" }],
    },
    {
      name: "hover",
      means: "The pointer is over the button that opens it",
      do: [{ hover: { role: "button", name: "Rename bed" } }],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      from: rename,
      does: "Opens it, and moves the focus to the first control in it",
      then: { focus: close, tree: renameOpen },
    },
    {
      keys: "Tab",
      after: [{ click: rename }],
      from: save,
      does: "Goes from the last control in it to the first, and never to the page behind",
      then: { focus: close },
    },
    {
      keys: "Shift+Tab",
      after: [{ click: rename }],
      from: close,
      does: "Goes from the first control in it to the last",
      then: { focus: save },
    },
    {
      keys: "Escape",
      after: [{ click: rename }],
      from: cancel,
      does: "Closes it, and gives the focus back to the button that opened it",
      then: { focus: rename, event: "close" },
    },
    {
      keys: "Escape",
      example: "confirm",
      after: [{ click: remove }],
      from: keep,
      does: "Does nothing where a choice has to be made",
      then: { focus: keep, tree: deleteOpen },
    },
  ],
  pointer: [
    {
      click: close,
      after: [{ click: rename }],
      does: "Closes it, and gives the focus back to the button that opened it",
      then: { focus: rename, event: "close" },
    },
    {
      click: cancel,
      after: [{ click: rename }],
      does: "Closes it, and gives the focus back to the button that opened it",
      then: { focus: rename },
    },
  ],
  accessibility: [
    "Give it a heading, which is its name. A dialog that asks to confirm something also names its words with aria-describedby.",
    "The page behind it cannot be used, and the focus stays in it until it closes. Put the safest choice first, since the focus starts on the first control.",
    "Escape and a close button close it. Take them away only when a person has to choose, as before something is deleted.",
  ],
  recommended: [
    "A short task that the page waits for, such as renaming something or confirming a deletion.",
    "A drawer for the details of one thing in a list, which a person reads beside it.",
    "A bottom sheet on a phone, for a few choices that a thumb reaches.",
  ],
  mistakes: [
    "A dialog that opens another dialog. Finish one task before the next.",
    "A long form in a dialog. Give it a page of its own, which can be linked to and kept.",
    "A dialog that opens by itself when a page loads. Nobody asked for it.",
  ],
  examples: {
    example: { shows: "A dialog with a short form", tree: `- button "Rename bed"` },
    drawer: { shows: "A drawer with the details of one bed", tree: `- button "Bed details"` },
    sheet: { shows: "A bottom sheet with a list that scrolls", tree: `- button "What is sown"` },
    confirm: {
      shows: "A dialog that asks to confirm a deletion, which only a choice closes",
      tree: `- button "Delete bed"`,
    },
  },
  text: {
    "Rename bed": { ar: "إعادة تسمية الحوض", ur: "کیاری کا نام بدلیں" },
    Close: { ar: "إغلاق", ur: "بند کریں" },
    Name: { ar: "الاسم", ur: "نام" },
    Cancel: { ar: "إلغاء", ur: "منسوخ کریں" },
    Save: {
      ar: "حفظ",
      ur: "محفوظ کریں",
      long: {
        en: "Save the new name for everyone who works in this garden",
        ar: "حفظ الاسم الجديد لكل من يعمل في هذه الحديقة",
        ur: "اس باغ میں کام کرنے والے ہر شخص کے لیے نیا نام محفوظ کریں",
      },
    },
    "Bed details": { ar: "تفاصيل الحوض", ur: "کیاری کی تفصیل" },
    "Bed 12": { ar: "الحوض 12", ur: "کیاری 12" },
    "Four metres by one, in the sun from noon.": {
      ar: "أربعة أمتار في متر، تحت الشمس من الظهر.",
      ur: "چار میٹر لمبی اور ایک میٹر چوڑی، دوپہر سے دھوپ میں۔",
    },
    "What is sown": { ar: "ما زُرع", ur: "کیا بویا گیا ہے" },
    Done: { ar: "تم", ur: "ہو گیا" },
    Beans: { ar: "الفاصوليا", ur: "پھلیاں" },
    Leeks: { ar: "الكراث", ur: "گندنا" },
    Onions: { ar: "البصل", ur: "پیاز" },
    Carrots: { ar: "الجزر", ur: "گاجر" },
    Garlic: { ar: "الثوم", ur: "لہسن" },
    Spinach: { ar: "السبانخ", ur: "پالک" },
    Lettuce: { ar: "الخس", ur: "سلاد" },
    Peas: { ar: "البازلاء", ur: "مٹر" },
    "Delete bed": { ar: "حذف الحوض", ur: "کیاری حذف کریں" },
    "Delete bed 12?": { ar: "حذف الحوض 12؟", ur: "کیاری 12 حذف کریں؟" },
    "Its notes and plantings go with it.": {
      ar: "تُحذف معه ملاحظاته ومزروعاته.",
      ur: "اس کے نوٹس اور کاشت بھی ساتھ چلے جائیں گے۔",
    },
    "Keep bed": { ar: "إبقاء الحوض", ur: "کیاری رکھیں" },
    Delete: { ar: "حذف", ur: "حذف کریں" },
  },
} satisfies ComponentRecord;
