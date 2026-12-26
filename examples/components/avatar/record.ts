import type { ComponentRecord } from "../../component-record.ts";

export default {
  category: "Data",
  featured: 3,
  use: "Who a record belongs to, at a glance: their picture, or their initials when there is none.",
  properties: [
    {
      name: "name",
      type: "string",
      use: "The person's name, which a screen reader hears and the initials come from",
      html: 'aria-label="…" on the avatar, and the initials written in it',
    },
    {
      name: "src",
      type: "string",
      use: "Their picture. Without it, or when it does not load, the initials show",
      html: 'an <img alt=""> after the initials; the avatar\'s script hides one that fails',
    },
    {
      name: "size",
      type: '"compact" | "default" | "comfortable"',
      default: '"default"',
      use: "32px, 36px or 44px across",
      html: 'data-size="compact"',
    },
    {
      name: "decorative",
      type: "boolean",
      default: "false",
      use: "Beside the person's name, where a screen reader would hear the name twice",
      html: 'aria-hidden="true" in place of role and aria-label',
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "A picture, a picture that did not load, and no picture" },
    { name: "sizes", example: "sizes", means: "Compact, default and comfortable" },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Passes over it: an avatar is not a control",
      then: { focus: "nothing" },
    },
  ],
  accessibility: [
    "Name it after the person. Beside their name, make it decorative, so that the name is heard once.",
    "Its picture has an empty alt: the avatar's name says who it is.",
  ],
  recommended: [
    "At the start of a list's row or a table's first column, before the person's name.",
    "The same size as the controls around it: compact in a compact table.",
  ],
  mistakes: [
    "A picture with no initials under it. A picture that fails would leave a blank circle.",
    "An avatar as the only way to tell who someone is. Write their name too.",
  ],
  examples: {
    example: {
      shows: "A picture, a picture that did not load, and no picture",
      tree: `
- img "Amina Yusuf"
- img "Tomás Reyes"
- img "Lena Park"`,
    },
    sizes: {
      shows: "Compact, default and comfortable",
      tree: `
- img "Lena Park"
- img "Lena Park"
- img "Lena Park"`,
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
    AY: { ar: "أي", ur: "اي" },
    "Tomás Reyes": { ar: "توماس رييس", ur: "ٹوماس ریئس" },
    TR: { ar: "تر", ur: "ٹر" },
    "Lena Park": { ar: "لينا بارك", ur: "لینا پارک" },
    LP: { ar: "لب", ur: "لپ" },
  },
} satisfies ComponentRecord;
