import type { ComponentRecord, Part } from "../../component-record.ts";

const wait: Part = { role: "link", name: "How long we keep it" };
const recover: Part = { role: "link", name: "Forgot your password?" };

export default {
  category: "Content",
  use: "Goes to another page, or to another place on this one.",
  properties: [
    {
      name: "href",
      type: "string",
      use: "Where it goes",
      html: "href",
    },
    {
      name: "standalone",
      type: "boolean",
      default: "false",
      use: "It is on a line of its own, and not in a sentence: it has its own type, and a finger can hit it within 44px",
      html: "data-standalone",
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<a />",
      use: "The link of the app's router, such as <RouterLink to='/help' />, which then says where it goes",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the link's",
      html: "class, after ink-link",
    },
  ],
  events: [
    { when: "It is clicked, tapped or followed with a key", html: "click", react: "onClick" },
  ],
  states: [
    { name: "rest", means: "Ready to be followed" },
    { name: "hover", means: "The pointer is over it", do: [{ hover: wait }] },
    { name: "focus", means: "The keyboard is on it", do: [{ focus: wait }, { press: "Shift" }] },
    { name: "standalone", example: "standalone", means: "It is on a line of its own" },
    {
      name: "standalone-focus",
      example: "standalone",
      means: "The keyboard is on one that stands alone",
      do: [{ press: "Tab" }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the link", then: { focus: wait } },
    { keys: "Enter", from: wait, does: "Follows it", then: { event: "click" } },
    {
      keys: "Enter",
      example: "standalone",
      from: recover,
      does: "Follows it",
      then: { event: "click" },
    },
  ],
  pointer: [{ click: wait, does: "Follows it", then: { event: "click" } }],
  accessibility: [
    "Its words say where it goes, also when they are read out without the sentence.",
    "The line under it stays, since colour alone does not show a link to everyone.",
    "Say so in the words when it opens a new tab or starts a download.",
  ],
  recommended: [
    "In a sentence, on the few words that name the place.",
    "Standalone for a second way on, such as under a sign-in form.",
  ],
  mistakes: [
    '"Click here" or "Read more". A list of links then says the same on each line.',
    "A link that changes something, such as one that deletes. Use a button.",
    "Standalone in the middle of a sentence. It would not break over two lines as the words do.",
  ],
  examples: {
    example: {
      shows: "A link in a sentence",
      tree: `
- paragraph:
  - text: A parcel can wait.
  - link "How long we keep it":
    - /url: "#waiting"`,
    },
    standalone: {
      shows: "A link on a line of its own",
      tree: `
- paragraph:
  - link "Forgot your password?":
    - /url: "#recover"`,
    },
  },
  text: {
    "A parcel can wait.": {
      ar: "يمكن للطرد أن ينتظر.",
      ur: "پارسل انتظار کر سکتا ہے۔",
      long: {
        en: "A parcel can wait at the shop until you have the time to come and collect it.",
        ar: "يمكن للطرد أن ينتظر في المتجر حتى يتوفر لك الوقت لاستلامه.",
        ur: "پارسل دکان پر اس وقت تک رہ سکتا ہے جب تک آپ کو اسے لینے آنے کا وقت نہ ملے۔",
      },
    },
    "How long we keep it": {
      ar: "مدة احتفاظنا به",
      ur: "ہم اسے کتنے دن رکھتے ہیں",
      long: {
        en: "How long we keep it, and what happens to the seeds after that",
        ar: "مدة احتفاظنا به، وما يحدث للبذور بعد ذلك",
        ur: "ہم اسے کتنے دن رکھتے ہیں، اور اس کے بعد بیجوں کا کیا ہوتا ہے",
      },
    },
    "Forgot your password?": {
      ar: "هل نسيت كلمة المرور؟",
      ur: "پاس ورڈ بھول گئے؟",
      long: {
        en: "Forgot your password, or never had one for this shop?",
        ar: "هل نسيت كلمة المرور، أو لم تكن لديك واحدة لهذا المتجر؟",
        ur: "پاس ورڈ بھول گئے، یا اس دکان کے لیے کبھی تھا ہی نہیں؟",
      },
    },
  },
} satisfies ComponentRecord;
