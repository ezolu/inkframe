// A combobox: typing filters a list of options under the input. Without this script
// it is the browser's own input with suggestions, which a form sends all the same.
// Comboboxes that are added later are set up as they get the focus.
import { enhanceAll, enhanceCombobox } from "../../combobox.ts";

const selector = ".ink-combobox:not([data-inline])";

enhanceAll(document, selector);

document.addEventListener(
  "focusin",
  (event) => {
    const root = (event.target as Element).closest?.<HTMLElement>(selector);
    if (root && !root.hasAttribute("data-ink-ready")) enhanceCombobox(root);
  },
  true,
);
