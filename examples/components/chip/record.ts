import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Data",
  use: "A label that a record carries, such as a topic or a group, which says nothing of its state.",
  properties: [
    {
      name: "direction",
      type: '"row" | "column"',
      default: '"row"',
      use: "On ChipList, wrap chips in a row or stack links in a column",
      html: 'data-direction="column" on ink-chip-list',
    },
    {
      name: "render",
      type: "ReactElement",
      default: "<span />",
      use: "Use an anchor with an href to link to a record",
      html: "the class, on that element",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the chip's",
      html: "class, after ink-chip",
    },
  ],
  events: [{ when: "A link is followed", html: "click", react: "onClick" }],
  pointer: [
    {
      example: "links",
      click: { role: "link", name: "Amina Yusuf" },
      does: "Follows the link",
      then: { event: "click" },
    },
  ],
  states: [
    { name: "rest", means: "A fine line round it, in the colours of the text" },
    {
      name: "link-focus",
      example: "links",
      means: "A ring surrounds the focused link",
      do: [{ press: "Tab" }],
    },
    { name: "links", example: "links", means: "Underlined links have a target of at least 44px" },
  ],
  keyboard: [
    {
      keys: "Tab",
      example: "links",
      does: "Moves to the first link",
      then: { focus: { role: "link", name: "Amina Yusuf" } },
    },
    {
      keys: "Enter",
      example: "links",
      from: { role: "link", name: "Amina Yusuf" },
      does: "Follows the link",
      then: { event: "click" },
    },
    {
      keys: "Tab",
      does: "Passes over plain labels",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "Use an anchor with an href for a link. Put aria-current on the current link and say Current in words so that colour is never the only cue.",
    "Several chips go in a ChipList, a list a screen reader counts. Name it, as Interests here.",
  ],
  recommended: [
    "For what a person gave a record, such as its topics, under its name or in a table's column.",
  ],
  mistakes: [
    "A chip for a state, such as Paid. That is a badge, in a status colour.",
    "A chip to filter a list by. A filter pill does that, and can be pressed.",
  ],
  examples: {
    example: {
      shows: "A member's interests",
      tree: `
- list "Interests":
  - listitem: Gardening
  - listitem: Seed swaps
  - listitem: Composting`,
    },
    links: {
      shows: "An index of member links with the current page marked",
      tree: `
- list "Members":
  - listitem:
    - link "Amina Yusuf":
      - /url: "#amina"
  - listitem:
    - link "Tomás Reyes · Current":
      - /url: "#tomas"
  - listitem:
    - link "Lena Park":
      - /url: "#lena"`,
    },
  },
  text: {
    "Amina Yusuf": {
      ar: "أمينة يوسف",
      ur: "امینہ یوسف",
      long: {
        en: "Amina Yusuf Abdullahi-Okonkwo",
        ar: "أمينة يوسف عبد الله أوكونكوو",
        ur: "امینہ یوسف عبداللہی اوکونکوو",
      },
    },
    "Tomás Reyes · Current": { ar: "توماس رييس · الحالي", ur: "ٹوماس ریئس · موجودہ" },
    Members: { ar: "الأعضاء", ur: "اراکین" },
    "Lena Park": { ar: "لينا بارك", ur: "لینا پارک" },
    Interests: { ar: "الاهتمامات", ur: "دلچسپیاں" },
    Gardening: {
      ar: "البستنة",
      ur: "باغبانی",
      long: {
        en: "Gardening on balconies and small rooftops",
        ar: "البستنة على الشرفات والأسطح الصغيرة",
        ur: "بالکونیوں اور چھوٹی چھتوں پر باغبانی",
      },
    },
    "Seed swaps": { ar: "تبادل البذور", ur: "بیجوں کا تبادلہ" },
    Composting: { ar: "صنع السماد", ur: "کھاد بنانا" },
  },
} satisfies ComponentRecord;
