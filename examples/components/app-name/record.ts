import type { ComponentRecord, Part } from "../../component-record.ts";

const start: Part = { role: "link", name: "Tansy Lane" };

export default {
  category: "Navigation",
  use: "Says which app this is: its name, beside the logo of its theme.",
  properties: [
    {
      name: "href",
      type: "string",
      use: "The start of the app. Without it the name is text, and no link",
      html: "an a element with href, or a span",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "The app's name",
      html: "the text, after the logo",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the component's",
      html: "class, after ink-app-name",
    },
  ],
  events: [
    { when: "The link is clicked, tapped or followed with a key", html: "click", react: "onClick" },
  ],
  states: [
    {
      name: "rest",
      means: "A link to the start. An app whose theme has a logo has that before it",
    },
    { name: "focus", means: "The keyboard is on it", do: [{ press: "Tab" }] },
    { name: "text", example: "text", means: "The name where it leads nowhere" },
  ],
  keyboard: [
    { keys: "Tab", does: "Moves to the link", then: { focus: start } },
    { keys: "Enter", from: start, does: "Goes to the start of the app", then: { event: "click" } },
  ],
  accessibility: [
    "The name is text, so it is read out. The logo beside it says the same, and is left out.",
    "On a page where it would lead to the page itself, such as sign-in, leave href out.",
  ],
  recommended: [
    "Once at the top of an app's navigation, and above the form of a sign-in page.",
    "With the name from the theme's own file, so that it is written in one place.",
  ],
  mistakes: [
    "A logo that already has the name in it: the name is there twice. The theme's logo is the mark alone.",
    "As the heading of a page. The heading says what the page is for.",
  ],
  examples: {
    example: {
      shows: "The name at the top of an app",
      tree: '- link "Tansy Lane":\n  - /url: "#start"',
    },
    text: { shows: "The name on a sign-in page", tree: "- text: Tansy Lane" },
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
  },
} satisfies ComponentRecord;
