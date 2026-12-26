import type { ComponentRecord, Part } from "../../component-record.ts";

const chooser: Part = { role: "button", name: "Receipts" };
const retry: Part = { role: "button", name: "Retry invoice-march.pdf" };

export default {
  category: "Forms",
  use: "Lets a person choose files to send, and shows how each one's upload goes, with a way to remove a file or try a failed one again.",
  properties: [
    {
      name: "accept",
      type: "string",
      use: 'What may be chosen, as extensions and types: ".pdf, image/*". Anything else is rejected',
      html: 'accept=".pdf,.png"',
    },
    {
      name: "maxSize",
      type: "number",
      use: "The largest file, in bytes. A larger one is rejected",
      html: 'data-max-size="2000000"',
    },
    {
      name: "multiple",
      type: "boolean",
      default: "false",
      use: "More than one file may be chosen at once",
      html: "multiple",
    },
    {
      name: "upload",
      type: "(job: UploadJob) => Promise<void>",
      use: "Sends one file, and reports progress(value) as it goes. It throws, with the reason as its message, when the file does not get there. Left out, the files wait to be sent with the form",
      html: 'the "ink-upload" event: call preventDefault, then detail.progress(value), detail.complete() or detail.fail(message)',
    },
    {
      name: "defaultFiles",
      type: "FileEntry[]",
      use: "Files listed from before, such as those of a record being edited, each with its name and state",
      html: "an li.ink-file for each in the list, as the states example has them",
    },
    {
      name: "labels",
      type: "Partial<FileUploadLabels>",
      use: "Its words in the page's language. rejected says what is allowed",
      html: "data-waiting, data-uploading, data-complete, data-failed, data-rejected, data-remove and data-retry on the input",
    },
    {
      name: "className",
      type: "string",
      use: "Classes of the app's own, which win over the input's",
      html: "class, after ink-file-upload",
    },
  ],
  events: [
    { when: "A person chooses files", html: "change", react: "the files are listed and sent" },
    { when: "An allowed file is ready to be sent", html: "ink-upload", react: "upload" },
  ],
  variables: { "--ink-file-progress": "How much of a file's bar is filled, as a percentage" },
  states: [
    { name: "rest", means: "Nothing chosen yet" },
    { name: "focus", means: "The chooser opens with Enter or Space", do: [{ press: "Tab" }] },
    {
      name: "files",
      example: "states",
      means: "A file waiting, one uploading, one uploaded, one rejected and one that failed",
    },
    {
      name: "retry-focus",
      example: "states",
      means: "A person is on the Retry of a failed file",
      do: [{ focus: retry }],
    },
  ],
  keyboard: [{ keys: "Tab", does: "Moves to the chooser", then: { focus: chooser } }],
  accessibility: [
    "Its name comes from the label of the field it is in. The help says what is allowed before a person chooses.",
    "Each file's state is said once as it changes: uploading, uploaded, rejected or failed. Its percentage is on its bar, and is not read out each time.",
    "A rejected file says what is allowed, so that a person knows what to choose instead.",
    "Remove and Retry are named after their file too, such as Remove lease.pdf, so that a list of them can be told apart. After a file is removed, the focus goes to the next file, or back to the chooser.",
  ],
  recommended: [
    "The rules in the help, and the same rules in accept and maxSize. The server checks them again.",
    "An upload function that reports progress once it knows the size, so that the bar says how far it has got.",
  ],
  mistakes: [
    "Saying every percentage to a screen reader. Say when a file starts and ends.",
    "A rejection that says only that a file is wrong, and not what would be right.",
    "Dropping files on the page as the only way to choose them. This upload has a chooser alone.",
  ],
  examples: {
    example: {
      shows: "A chooser for receipts, with a simulated upload",
      tree: `
- text: Receipts
- button "Receipts"
- paragraph: PDF or PNG, up to 2 MB each`,
    },
    states: {
      shows: "Each state a file can be in",
      tree: `
- text: Documents
- button "Documents"
- list:
  - listitem:
    - text: lease-2026.pdf Waiting
    - button "Remove lease-2026.pdf": Remove
  - listitem:
    - text: floor-plan.png Uploading
    - progressbar "floor-plan.png"
    - button "Remove floor-plan.png": Remove
  - listitem:
    - text: insurance.pdf Uploaded
    - button "Remove insurance.pdf": Remove
  - listitem:
    - text: site-video.mov Choose a PDF or PNG of up to 2 MB
    - button "Remove site-video.mov": Remove
  - listitem:
    - text: invoice-march.pdf The connection was lost
    - button "Retry invoice-march.pdf": Retry
    - button "Remove invoice-march.pdf": Remove`,
    },
  },
  text: {
    Receipts: {
      ar: "الإيصالات",
      ur: "رسیدیں",
      long: {
        en: "Receipts for the expenses of this trip",
        ar: "إيصالات مصاريف هذه الرحلة",
        ur: "اس سفر کے اخراجات کی رسیدیں",
      },
    },
    "PDF or PNG, up to 2 MB each": {
      ar: "PDF أو PNG، حتى 2 ميغابايت لكل ملف",
      ur: "PDF یا PNG، ہر فائل 2 MB تک",
    },
    "Choose a PDF or PNG of up to 2 MB": {
      ar: "اختر ملف PDF أو PNG بحجم 2 ميغابايت كحد أقصى",
      ur: "2 MB تک کی PDF یا PNG فائل منتخب کریں",
    },
    Documents: { ar: "المستندات", ur: "دستاویزات" },
    Waiting: { ar: "في الانتظار", ur: "منتظر" },
    Uploading: { ar: "جارٍ الرفع", ur: "اپ لوڈ ہو رہی ہے" },
    Uploaded: { ar: "تم الرفع", ur: "اپ لوڈ ہو گئی" },
    "The connection was lost": { ar: "انقطع الاتصال", ur: "رابطہ ٹوٹ گیا" },
    Remove: { ar: "إزالة", ur: "ہٹائیں" },
    Retry: { ar: "إعادة المحاولة", ur: "دوبارہ کوشش کریں" },
    "lease-2026.pdf": { ar: "lease-2026.pdf", ur: "lease-2026.pdf" },
    "floor-plan.png": { ar: "floor-plan.png", ur: "floor-plan.png" },
    "insurance.pdf": { ar: "insurance.pdf", ur: "insurance.pdf" },
    "site-video.mov": { ar: "site-video.mov", ur: "site-video.mov" },
    "invoice-march.pdf": { ar: "invoice-march.pdf", ur: "invoice-march.pdf" },
  },
} satisfies ComponentRecord;
