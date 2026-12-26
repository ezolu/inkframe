import type { ComponentRecord, Part } from "../../component-record.ts";

const update: Part = { role: "link", name: "Update card" };

export default {
  category: "Feedback",
  use: "Says what happened in one part of a page, beside what it is about, and what to do next.",
  properties: [
    {
      name: "status",
      type: '"success" | "information" | "warning" | "error"',
      use: "What happened. It sets the colour and the icon, which are the same in every app, and how soon a screen reader says it",
      html: "data-status, with the status's icon first and its role: status for success and information, alert for a warning or an error",
    },
    {
      name: "title",
      type: "ReactNode",
      use: "What happened, in a few words",
      html: "a p element with the class ink-alert-title, in a div with the class ink-alert-body",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "More about it, and what to do",
      html: "a div with the class ink-alert-text, after the title",
    },
    {
      name: "action",
      type: "ReactNode",
      use: "A link or a button that puts it right",
      html: "in a div with the class ink-alert-action, last in the body",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the alert's",
      html: "class, after ink-alert",
    },
  ],
  events: [],
  states: [
    { name: "error", means: "Something failed, and the alert says how to put it right" },
    {
      name: "statuses",
      means: "Success, information, a warning and an error, each with its colour and icon",
      example: "statuses",
    },
    { name: "focus", means: "The keyboard is on its action", do: [{ press: "Tab" }] },
  ],
  keyboard: [{ keys: "Tab", does: "Moves to its action", then: { focus: update } }],
  pointer: [{ click: update, does: "Follows its action", then: { event: "click" } }],
  accessibility: [
    "Say the status in words, in the title or the text. The colour and the icon are for those who see them.",
    "Add it to the page when it happens: a screen reader says it then, without the focus moving. One that is there when the page opens is read with the page.",
    "Leave it until what it says is no longer true. It never goes by itself.",
  ],
  recommended: [
    "Beside what it is about: above a form that could not be sent, or at the top of a card whose data failed to load.",
    "A title that says what happened, and a link or a button that puts it right.",
    "A banner instead for what concerns the whole app, and a toast for brief news of what a person just did.",
  ],
  mistakes: [
    "An error of one field. The field says it, under itself.",
    "Taking the focus to it. A screen reader says it anyway, and the person loses their place.",
    "The status in its colour alone.",
  ],
  examples: {
    example: {
      shows: "A payment that failed, with a link to put it right",
      tree: `
- alert:
  - paragraph: Payment failed
  - text: The card ending 4242 was declined.
  - link "Update card":
    - /url: "#card"`,
    },
    statuses: {
      shows: "The four statuses",
      tree: `
- status:
  - paragraph: Changes saved
- status:
  - paragraph: Orders sync every hour
- alert:
  - paragraph: Two products are out of stock
- alert:
  - paragraph: The import failed`,
    },
  },
  text: {
    "Payment failed": { ar: "فشل الدفع", ur: "ادائیگی ناکام ہو گئی" },
    "The card ending 4242 was declined.": {
      ar: "رُفضت البطاقة المنتهية بـ 4242.",
      ur: "4242 پر ختم ہونے والا کارڈ مسترد ہو گیا۔",
      long: {
        en: "The card ending 4242 was declined by the bank that issued it, which gave no reason.",
        ar: "رفض البنك الذي أصدر البطاقة المنتهية بـ 4242 الدفع، ولم يذكر السبب.",
        ur: "4242 پر ختم ہونے والا کارڈ جاری کرنے والے بینک نے بغیر کوئی وجہ بتائے مسترد کر دیا۔",
      },
    },
    "Update card": { ar: "حدّث البطاقة", ur: "کارڈ بدلیں" },
    "Changes saved": { ar: "حُفظت التغييرات", ur: "تبدیلیاں محفوظ ہو گئیں" },
    "Orders sync every hour": { ar: "تُزامَن الطلبات كل ساعة", ur: "آرڈر ہر گھنٹے ملائے جاتے ہیں" },
    "Two products are out of stock": {
      ar: "نفد منتجان من المخزون",
      ur: "دو مصنوعات ختم ہو گئی ہیں",
    },
    "The import failed": { ar: "فشل الاستيراد", ur: "درآمد ناکام ہو گئی" },
  },
} satisfies ComponentRecord;
