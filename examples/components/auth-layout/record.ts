import type { ComponentRecord, Part } from "../../component-record.ts";

const email: Part = { role: "textbox", name: "Email address" };
const password: Part = { role: "textbox", name: "Password" };
const submit: Part = { role: "button", name: "Sign in" };

export default {
  showcase: "Sign in",
  category: "Layout",
  use: "Arranges a page for coming in to an app: signing in, getting back in, or the first steps. One form on a sheet, at the middle of the ink.",
  properties: [
    {
      name: "topBar",
      type: "ReactNode",
      use: "A TopBar with the app's name, and a quiet button at most",
      html: "The header with ink-top-bar, before the main element",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "What is on the sheet: a heading of the first level, and one form or message",
      html: "What is in the main element with ink-auth-layout-sheet",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the layout's",
      html: "class, after ink-auth-layout",
    },
  ],
  events: [],
  states: [
    { name: "sign-in", means: "A form to sign in with" },
    {
      name: "invalid",
      means: "The form was sent too early. The sheet grows down, and nothing above an error moves",
      do: [{ focus: submit }, { press: "Enter" }],
    },
    {
      name: "recovery",
      example: "recovery",
      means: "What happens next, after asking to get back in",
    },
    { name: "onboarding", example: "onboarding", means: "A first question, which can be skipped" },
    { name: "focus", means: "The keyboard is on the first field", do: [{ press: "Tab" }] },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the first field", then: { focus: email } },
    {
      keys: "Enter",
      from: password,
      does: "Sends the form, or goes to the first field that stops it",
      then: { focus: email, tree: "- alert: Enter your email address" },
    },
  ],
  accessibility: [
    "The sheet is the page's main part, so a page in this layout has no other main element.",
    "The heading says which step this is. Where a step takes the place of another without a new page, move the focus to its heading.",
    "Each required field has a star that is not read out. Say once what it means, or say in words what to fill in.",
    'Say what a field is for with autocomplete: "username" and "current-password" to sign in, so that a password manager can fill them in.',
    "There is so little before the form that the page needs no link past it.",
  ],
  recommended: [
    "One thing to do on each page, with its button as wide as the fields.",
    "Comfortable controls, of 44px.",
    "The same answer to everyone who asks to get back in, whether the address has an account or not.",
  ],
  mistakes: [
    "The app's navigation. Whoever is not in yet cannot go there.",
    "A long form. A page with sections needs the app's own layout.",
    "A card on the sheet, which is a surface already.",
  ],
  examples: {
    example: {
      shows: "Signing in",
      fillsScreen: true,
      tree: `
- banner: Tansy Lane
- main:
  - heading "Sign in" [level=1]
  - paragraph: Fill in both fields to see your beds and your seeds.
  - text: Email address
  - textbox "Email address" [required]
  - text: Password
  - textbox "Password" [required]
  - button "Sign in"
  - paragraph:
    - link "Forgotten your password?":
      - /url: "#recover"`,
    },
    recovery: {
      shows: "What happens after a person asks to get back in",
      fillsScreen: true,
      tree: `
- banner: Tansy Lane
- main:
  - heading "Check your email" [level=1]
  - paragraph: If this address has an account, a link is on its way to it.
  - paragraph: The link works for an hour. With it you choose a new password.
  - button "Ask again"
  - paragraph:
    - link "Back to signing in":
      - /url: "#sign-in"`,
    },
    onboarding: {
      shows: "The first steps of someone new",
      fillsScreen: true,
      tree: `
- banner:
  - text: Tansy Lane
  - button "Skip"
- main:
  - heading "Welcome to the garden" [level=1]
  - group "What should we remind you of?":
    - text: What should we remind you of?
    - paragraph: You can change this later
    - text: Watering
    - checkbox "Watering" [checked]
    - text: Sowing
    - checkbox "Sowing"
  - button "Go to the garden"`,
    },
  },
  text: {
    "Tansy Lane": {
      ar: "تانسي لين",
      ur: "ٹینزی لین",
      long: {
        en: "Tansy Lane Community Garden and Seed Library",
        ar: "حديقة تانسي لين المجتمعية ومكتبة البذور",
        ur: "ٹینزی لین کمیونٹی گارڈن اور بیجوں کی لائبریری",
      },
    },
    "Sign in": { ar: "تسجيل الدخول", ur: "سائن ان کریں" },
    "Fill in both fields to see your beds and your seeds.": {
      ar: "املأ الحقلين لترى أحواضك وبذورك.",
      ur: "اپنی کیاریاں اور بیج دیکھنے کے لیے دونوں خانے بھریں۔",
    },
    "Email address": { ar: "البريد الإلكتروني", ur: "ای میل پتہ" },
    "Enter your email address": { ar: "أدخل بريدك الإلكتروني", ur: "اپنا ای میل پتہ درج کریں" },
    Password: { ar: "كلمة المرور", ur: "پاس ورڈ" },
    "Enter your password": { ar: "أدخل كلمة المرور", ur: "اپنا پاس ورڈ درج کریں" },
    "Forgotten your password?": {
      ar: "هل نسيت كلمة المرور؟",
      ur: "پاس ورڈ بھول گئے؟",
      long: {
        en: "Forgotten your password, or never had one for the garden?",
        ar: "هل نسيت كلمة المرور أو لم تكن لديك واحدة للحديقة قط؟",
        ur: "پاس ورڈ بھول گئے، یا باغ کے لیے کبھی پاس ورڈ تھا ہی نہیں؟",
      },
    },
    "Check your email": { ar: "تحقق من بريدك الإلكتروني", ur: "اپنی ای میل دیکھیں" },
    "If this address has an account, a link is on its way to it.": {
      ar: "إذا كان لهذا العنوان حساب، فالرابط في طريقه إليه.",
      ur: "اگر اس پتے کا اکاؤنٹ ہے تو لنک بھیج دیا گیا ہے۔",
    },
    "The link works for an hour. With it you choose a new password.": {
      ar: "يعمل الرابط لمدة ساعة، وبه تختار كلمة مرور جديدة.",
      ur: "لنک ایک گھنٹے تک کام کرتا ہے۔ اس سے آپ نیا پاس ورڈ چنتے ہیں۔",
    },
    "Ask again": { ar: "اطلب مرة أخرى", ur: "دوبارہ درخواست کریں" },
    "Back to signing in": { ar: "العودة إلى تسجيل الدخول", ur: "سائن ان پر واپس جائیں" },
    Skip: { ar: "تخطَّ", ur: "چھوڑیں" },
    "Welcome to the garden": { ar: "مرحبًا بك في الحديقة", ur: "باغ میں خوش آمدید" },
    "What should we remind you of?": {
      ar: "بماذا نذكّرك؟",
      ur: "ہم آپ کو کیا یاد دلائیں؟",
    },
    "You can change this later": {
      ar: "يمكنك تغيير هذا لاحقًا",
      ur: "آپ اسے بعد میں بدل سکتے ہیں",
    },
    Watering: { ar: "الري", ur: "پانی دینا" },
    Sowing: { ar: "البذر", ur: "بیج بونا" },
    "Go to the garden": { ar: "إلى الحديقة", ur: "باغ میں جائیں" },
  },
} satisfies ComponentRecord;
