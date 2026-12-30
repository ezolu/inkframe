import type { ComponentRecord } from "../../component-record.ts";

const action = { role: "button", name: "Log sowing" };

export default {
  category: "Feedback",
  use: "Show where a person is in a sequence and which steps they have finished.",
  properties: [
    {
      name: "layout",
      type: '"guide" | "track"',
      default: '"guide"',
      use: "A guide with instructions or a short row of labels without bodies",
      html: 'data-layout="track" on ink-steps',
    },
    {
      name: "status",
      type: "string",
      use: "A visible state such as Skipped on a step. The current label takes precedence in a guide.",
      html: "A badge in ink-steps-title",
    },
    {
      name: "items",
      type: "readonly Step[]",
      use: "Steps in reading order, each with a unique id and a title",
      html: "One li per step in ol.ink-steps",
    },
    {
      name: "current",
      type: "{ id: string, label: string }",
      use: "The current step and the word shown beside its title in a guide. Omit before work starts or after it ends.",
      html: 'aria-current="step" on one li and a badge in a guide',
    },
    {
      name: "done",
      type: "boolean",
      use: "On a step, replace the number with a tick. Each step can finish independently.",
      html: "data-done on li and a tick in ink-steps-marker",
    },
    {
      name: "description",
      type: "string",
      use: "On a step, its position and state in the page language",
      html: "ink-steps-description before the title",
    },
    {
      name: "body",
      type: "ReactNode",
      use: "Instructions or controls below a guide title",
      html: "After ink-steps-title",
    },
  ],
  events: [],
  states: [
    { name: "rest", means: "A guide with one step in progress" },
    { name: "action-focus", means: "The guide's action has focus", do: [{ press: "Tab" }] },
    { name: "track", example: "track", means: "A short sequence with a skipped step" },
    {
      name: "complete",
      example: "complete",
      kind: "success",
      means: "Every step is done and none is current",
    },
  ],
  keyboard: [
    { keys: "Tab", does: "Goes straight to the action", then: { focus: action } },
    { keys: "Tab", from: action, does: "Leaves the guide", then: { focus: "nothing" } },
  ],
  accessibility: [
    "Name the ordered list with aria-label or aria-labelledby. Keep role=list when removing the list markers.",
    "Give every step its position, total and state in words. Hide the decorative marker and any badge repeating that state from screen readers.",
  ],
  recommended: [
    "Use Steps when order matters and people need to see the tasks ahead.",
    "Keep a track short enough to read on a phone. Switch to a guide for more steps or longer titles.",
    "Let the app decide when work starts and ends, which steps are done and what each action does.",
  ],
  mistakes: [
    "For independent records use List. For a quantity such as how much of a file has uploaded use Progress.",
  ],
  examples: {
    example: {
      shows: "Sowing a bed, with an action on the current step",
      tree: `
- list "Planting carrots":
  - listitem:
    - text: Step 1 of 3, done. Prepare the bed
    - paragraph: Remove stones and loosen the soil.
  - listitem:
    - text: Step 2 of 3, current. Sow the seeds
    - paragraph: Sprinkle seeds along a shallow groove.
    - button "Log sowing"
  - listitem:
    - text: Step 3 of 3, next. Water the bed
    - paragraph: Use a fine spray.`,
    },
    track: {
      shows: "Watering after sowing in a bed that needed no preparation",
      tree: `
- list "Planting carrots":
  - listitem: Step 1 of 3, skipped. Prepare the bed
  - listitem: Step 2 of 3, done. Sow the seeds
  - listitem: Step 3 of 3, current. Water the bed`,
    },
    complete: {
      shows: "A finished guide with all its instructions still visible",
      tree: `
- list "Planting carrots":
  - listitem:
    - text: Step 1 of 3, done. Prepare the bed
    - paragraph: Remove stones and loosen the soil.
  - listitem:
    - text: Step 2 of 3, done. Sow the seeds
    - paragraph: Sprinkle seeds along a shallow groove.
  - listitem:
    - text: Step 3 of 3, done. Water the bed
    - paragraph: Use a fine spray.`,
    },
  },
  text: {
    "Step 3 of 3, done.": { ar: "الخطوة ٣ من ٣، مكتملة.", ur: "۳ میں سے تیسرا مرحلہ، مکمل۔" },
    Skipped: { ar: "تم التخطي", ur: "چھوڑ دیا" },
    "Step 1 of 3, skipped.": {
      ar: "الخطوة ١ من ٣، تم تخطيها.",
      ur: "۳ میں سے پہلا مرحلہ، چھوڑ دیا۔",
    },
    "Step 2 of 3, done.": { ar: "الخطوة ٢ من ٣، مكتملة.", ur: "۳ میں سے دوسرا مرحلہ، مکمل۔" },
    "Step 3 of 3, current.": {
      ar: "الخطوة ٣ من ٣، الحالية.",
      ur: "۳ میں سے تیسرا مرحلہ، جاری ہے۔",
    },
    "Planting carrots": { ar: "زراعة الجزر", ur: "گاجر کی کاشت" },
    "Prepare the bed": { ar: "جهّز الحوض", ur: "کیاری تیار کریں" },
    "Sow the seeds": {
      ar: "ازرع البذور",
      ur: "بیج بوئیں",
      long: {
        en: "Sow the seeds in evenly spaced rows across the bed",
        ar: "ازرع البذور في صفوف متساوية التباعد في الحوض",
        ur: "کیاری میں برابر فاصلے پر قطاروں میں بیج بوئیں",
      },
    },
    "Water the bed": { ar: "اسقِ الحوض", ur: "کیاری کو پانی دیں" },
    "Remove stones and loosen the soil.": {
      ar: "أزل الحجارة وفكّك التربة.",
      ur: "پتھر نکالیں اور مٹی نرم کریں۔",
    },
    "Sprinkle seeds along a shallow groove.": {
      ar: "انثر البذور في أخدود ضحل.",
      ur: "اتھلی نالی میں بیج چھڑکیں۔",
    },
    "Use a fine spray.": { ar: "استخدم رذاذًا خفيفًا.", ur: "ہلکا چھڑکاؤ کریں۔" },
    "Log sowing": { ar: "سجّل الزراعة", ur: "بوائی درج کریں" },
    Current: { ar: "الحالية", ur: "موجودہ" },
    "Step 1 of 3, done.": { ar: "الخطوة ١ من ٣، مكتملة.", ur: "۳ میں سے پہلا مرحلہ، مکمل۔" },
    "Step 2 of 3, current.": {
      ar: "الخطوة ٢ من ٣، الحالية.",
      ur: "۳ میں سے دوسرا مرحلہ، جاری ہے۔",
    },
    "Step 3 of 3, next.": { ar: "الخطوة ٣ من ٣، التالية.", ur: "۳ میں سے تیسرا مرحلہ، اگلا۔" },
  },
} satisfies ComponentRecord;
