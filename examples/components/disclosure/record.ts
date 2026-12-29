import type { ComponentRecord, Part } from "../../component-record.ts";

const gift: Part = { role: "summary", name: "Gift options" };
const delivery: Part = { role: "summary", name: "Delivery notes" };
export default {
  category: "Layout",
  use: "Show optional fields or details in place while the rest of the page stays available.",
  properties: [
    {
      name: "label",
      type: "string",
      use: "What the section contains, even when closed",
      html: "Text in summary after the decorative icon",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "The contents that stay mounted when hidden",
      html: "A div after summary",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      use: "Start with the contents visible",
      html: "open on details",
    },
    {
      name: "card",
      type: "boolean",
      default: "false",
      use: "Give the section its own card",
      html: "Add ink-card to details",
    },
    {
      name: "className",
      type: "string",
      use: "Classes for the section",
      html: "class, after ink-disclosure",
    },
  ],
  variables: { "--ink-disclosure-edge": "The inset of a disclosure that forms its own card" },
  events: [
    {
      when: "The section opens or closes",
      html: "toggle on details",
      react: "onToggle (read event.currentTarget.open)",
    },
  ],
  states: [
    { name: "rest", means: "Gift options is closed and Delivery notes is open" },
    { name: "hover", means: "The pointer is over the summary", do: [{ hover: gift }] },
    { name: "active", means: "The summary is pressed", do: [{ hold: gift }] },
    { name: "focus", means: "The summary has keyboard focus", do: [{ press: "Tab" }] },
    { name: "open", means: "Both sections are open", do: [{ click: gift }] },
    { name: "closed", means: "Both sections are closed", do: [{ click: delivery }] },
  ],
  keyboard: [
    {
      keys: "Tab",
      does: "Skips the hidden field and moves to the next summary",
      from: gift,
      then: { focus: delivery },
    },
    {
      keys: "Enter",
      does: "Opens the section and stays on its summary",
      from: gift,
      then: { focus: gift, event: "toggle", tree: '- textbox "Gift message"' },
    },
    {
      keys: "Space",
      does: "Closes the section and stays on its summary",
      from: delivery,
      then: { focus: delivery, event: "toggle", tree: "- group: Delivery notes" },
    },
    {
      keys: "Tab",
      does: "Moves into the open section",
      from: delivery,
      then: { focus: { role: "textbox", name: "Delivery instructions" } },
    },
    {
      keys: "Shift+Tab",
      does: "Returns to the summary",
      from: { role: "textbox", name: "Delivery instructions" },
      then: { focus: delivery },
    },
  ],
  pointer: [
    {
      click: gift,
      does: "Opens this section",
      then: { event: "toggle", tree: '- textbox "Gift message"' },
    },
  ],
  accessibility: [
    "Keep the same label in both states. The browser announces whether the section is expanded. Leave the chevron hidden from screen readers.",
    "Keep links and controls in the body, outside the summary.",
  ],
  recommended: [
    "For optional details in a card, or a whole card that can close. Several can stay open together.",
    "Use tabs for peer views shown one at a time. Use a dialog for a separate task that needs to hold focus.",
  ],
  mistakes: [
    "Hiding a required step or an error. Open the section before focusing a field that needs attention.",
    "Assuming a closed field is left out of a form. Its value is still sent.",
  ],
  examples: {
    example: {
      shows: "Gift options in a card and delivery notes as a card",
      tree: `
- group: Gift options
- group:
  - text: Delivery notes Delivery instructions
  - textbox "Delivery instructions"`,
    },
  },
  text: {
    "Gift options": {
      ar: "خيارات الهدية",
      ur: "تحفے کے اختیارات",
      long: {
        en: "Gift wrap and a personal message for the recipient",
        ar: "تغليف الهدية وإضافة رسالة شخصية للمستلم",
        ur: "تحفے کی پیکنگ اور وصول کرنے والے کے لیے ذاتی پیغام",
      },
    },
    "Gift message": { ar: "رسالة الهدية", ur: "تحفے کا پیغام" },
    "Delivery notes": {
      ar: "ملاحظات التوصيل",
      ur: "ترسیل کے نوٹس",
      long: {
        en: "Special delivery notes for the person bringing your parcel",
        ar: "ملاحظات توصيل خاصة بمن يحضر طردك",
        ur: "آپ کا پارسل پہنچانے والے کے لیے خاص ہدایات",
      },
    },
    "Delivery instructions": { ar: "تعليمات التوصيل", ur: "ترسیل کی ہدایات" },
  },
} satisfies ComponentRecord;
