import type { ComponentRecord } from "../../component-record.ts";

const quote = { role: "button", name: "Mina Meet at بوابة 3?" };
const heart = { role: "button", name: "Like 2" };
const liked = { tree: '- button "Like 3" [pressed]' };
const retry = { role: "button", name: "Retry" };
const retried = { tree: "- status: Sent" };
export default {
  category: "Content",
  use: "Shows one message and its sender in a conversation.",
  properties: [
    {
      name: "sender",
      type: "string",
      use: "The sender on every article, visible at the start of each run",
      html: "aria-label and the first strong element",
    },
    {
      name: "outgoing",
      type: "boolean",
      default: "false",
      use: "Align to the reading end",
      html: "data-outgoing",
    },
    {
      name: "continuation",
      type: "boolean",
      default: "false",
      use: "Follow a message by the same sender without repeating the name or picture",
      html: "data-continuation and omit the visible sender and avatar",
    },
    {
      name: "avatar",
      type: "ReactNode",
      use: "Optional compact portrait at the start of a run",
      html: "ink-message-avatar",
    },
    {
      name: "time",
      type: "string",
      use: "The displayed time of this message",
      html: "the time element",
    },
    {
      name: "dateTime",
      type: "string",
      use: "Machine-readable timestamp when the display is localised",
      html: "datetime",
    },
    {
      name: "edited",
      type: "string",
      use: "Localised edit marker",
      html: "a span before the time",
    },
    {
      name: "delivery",
      type: '{ state: "sending" | "sent" | "failed" | "read"; label: string }',
      use: "A delivery symbol and the words for it in this language",
      html: "role=status with data-delivery",
    },
    {
      name: "deleted",
      type: "string",
      use: "A localised placeholder that replaces the content, actions, edit and delivery details",
      html: "only an em in the body and the time in the details",
    },
    {
      name: "children",
      type: "ReactNode",
      use: "What the sender wrote",
      html: 'a div with dir="auto" inside ink-message-body',
    },
    {
      name: "quote",
      type: "ReactNode",
      use: "An excerpt before the reply",
      html: "ink-message-quote",
    },
    {
      name: "attachment",
      type: "ReactNode",
      use: "An attachment supplied by the application",
      html: "ink-message-attachment",
    },
    {
      name: "actions",
      type: "ReactNode",
      use: "Reaction counts and controls such as retry",
      html: "ink-message-actions",
    },
  ],
  events: [
    {
      when: "The reader activates a quote, reaction or retry",
      html: "click on the supplied button",
      react: "onClick on the supplied button",
    },
  ],
  states: [
    { name: "failed", kind: "error", example: "delivery", means: "A failed message offers Retry" },
    { name: "sending", kind: "loading", example: "delivery", means: "A message is still sending" },
    { name: "read", kind: "success", example: "delivery", means: "A read receipt was supplied" },
    { name: "deleted", kind: "empty", example: "delivery", means: "Only a placeholder remains" },
    {
      name: "sent",
      kind: "success",
      example: "delivery",
      means: "The retry succeeded",
      do: [{ click: retry }],
    },
    { name: "rest", means: "Two messages from one person followed by a reply." },
    { name: "focus", means: "The quote has keyboard focus", do: [{ press: "Tab" }] },
    { name: "selected", means: "You have added a heart", do: [{ click: heart }] },
  ],
  keyboard: [
    { example: "delivery", keys: "Enter", from: retry, does: "Retries delivery", then: retried },
    { keys: "Tab", does: "Moves to the quoted message control", then: { focus: quote } },
    { keys: "Space", from: heart, does: "Adds your reaction", then: liked },
    {
      keys: "Enter",
      from: { role: "button", name: "Like 3" },
      after: [{ click: heart }],
      does: "Removes your reaction",
      then: { tree: '- button "Like 2" [pressed=false]' },
    },
  ],
  pointer: [
    { example: "delivery", click: retry, does: "Retries delivery", then: retried },
    { click: heart, does: "Adds your reaction", then: liked },
  ],
  accessibility: [
    "Name every article with the sender. Keep the original order when the reading direction changes.",
    "Give the quote a description of the jump and move focus to its source. Keep the article out of the Tab order with tabindex=-1.",
    "Include the reaction count in the button name and expose selection with aria-pressed. Pair delivery symbols with localised text.",
    "Isolate names and excerpts with bdi. Give times and Latin filenames their own left-to-right direction.",
  ],
  recommended: [
    "Group and order messages in the application. It also supplies attachments, permissions, delivery updates and handlers.",
    "Use a compact decorative avatar. The name stays visible when the portrait is hidden in narrow spaces.",
  ],
  mistakes: [
    "Leaving deleted content or its actions in the page, even when hidden. Remove the original data from the application as well.",
    "Inferring a read receipt from elapsed time or showing actions that require hovering.",
  ],
  examples: {
    example: {
      shows: "An incoming pair and an outgoing reply",
      tree: `
- article "Mina":
  - strong: Mina
  - text: Meet at بوابة 3?
  - time: 09:12
- article "Mina":
  - text: Here is the map. garden-3.pdf Edited
  - time: 09:13
- article "You":
  - strong: You
  - button "Mina Meet at بوابة 3?":
    - strong: Mina
    - text: Meet at بوابة 3?
  - text: See you there!
  - time: 09:14
  - status: Sent
  - button "Like 2"`,
    },
    delivery: {
      shows: "Delivery updates and a deleted message",
      tree: `
- article "Mina":
  - strong: Mina
  - emphasis: Message deleted
  - time: 10:21
- article "You":
  - strong: You
  - text: I found the gate.
  - time: 10:22
  - status: Read
- article "You":
  - text: Come inside.
  - time: 10:23
  - status: Failed
  - button "Retry"
- article "You":
  - text: By the pond.
  - time: 10:24
  - status: Sending`,
    },
  },
  text: {
    "Message deleted": { ar: "حُذفت الرسالة", ur: "پیغام حذف ہو گیا" },
    "I found the gate.": { ar: "وجدت البوابة.", ur: "دروازہ مل گیا۔" },
    "Come inside.": { ar: "ادخل.", ur: "اندر آئیں۔" },
    "By the pond.": { ar: "بجانب البركة.", ur: "تالاب کے پاس۔" },
    Sending: { ar: "جارٍ الإرسال", ur: "بھیجا جا رہا ہے" },
    Read: { ar: "قُرئت", ur: "پڑھ لیا گیا" },
    Failed: { ar: "فشل الإرسال", ur: "بھیجنے میں ناکامی" },
    Retry: { ar: "أعد المحاولة", ur: "دوبارہ کوشش کریں" },
    M: { ar: "م", ur: "م" },
    "garden-3.pdf": { ar: "garden-3.pdf", ur: "garden-3.pdf" },
    "Jump to message from Mina": { ar: "انتقل إلى رسالة مينا", ur: "مینا کا پیغام دیکھیں" },
    Like: { ar: "إعجاب", ur: "پسند" },
    "Like 2": { ar: "إعجاب 2", ur: "پسند 2" },
    "Like 3": { ar: "إعجاب 3", ur: "پسند 3" },
    Sent: { ar: "أُرسلت", ur: "بھیج دیا گیا" },
    Mina: { ar: "مينا", ur: "مینا" },
    You: { ar: "أنت", ur: "آپ" },
    "Meet at بوابة 3?": { ar: "نلتقي عند Gate 3؟", ur: "Gate 3 پر ملیں؟" },
    "Here is the map.": {
      ar: "إليك الخريطة.",
      ur: "یہ رہا نقشہ۔",
      long: {
        en: "Here is the map of the garden with the paths to every entrance and the new greenhouse beside the pond.",
        ar: "إليك خريطة الحديقة مع الممرات المؤدية إلى جميع المداخل والدفيئة الجديدة بجانب البركة.",
        ur: "یہ رہا باغ کا نقشہ جس میں ہر دروازے تک جانے والے راستے اور تالاب کے پاس نیا گرین ہاؤس دکھایا گیا ہے۔",
      },
    },
    Edited: { ar: "معدّلة", ur: "ترمیم شدہ" },
    "See you there!": { ar: "أراك هناك!", ur: "وہیں ملیں گے!" },
  },
} satisfies ComponentRecord;
