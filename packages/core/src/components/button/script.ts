// Shows that what a button started is still going on, and keeps it from being
// started again meanwhile. A button with data-loading-label, whose words are the
// page's own, does so by itself when it sends a form. For anything else the app
// calls setLoading. One listener serves the whole page, so a button that is added
// later works too.
import { announce } from "../../announce.ts";

/** Those that a form set going. A page that Back returns to has been left by then. */
const sent = new Set<HTMLElement>();

/** What a button said of itself before it was loading, to say again after. */
const before = new WeakMap<HTMLElement, Record<string, string | null>>();
const taken = ["aria-disabled", "aria-description"];

/** Starts or ends the loading state of a button. The label says what is going on. */
export function setLoading(
  button: HTMLElement,
  loading: boolean,
  label: string = button.dataset.loadingLabel ?? "Loading",
): void {
  if (loading === button.hasAttribute("data-loading")) return;
  if (!loading) {
    sent.delete(button);
    button.removeAttribute("data-loading");
    for (const [name, value] of Object.entries(before.get(button) ?? {})) {
      if (value === null) button.removeAttribute(name);
      else button.setAttribute(name, value);
    }
    return;
  }
  before.set(button, Object.fromEntries(taken.map((name) => [name, button.getAttribute(name)])));
  button.setAttribute("data-loading", "");
  // Not disabled: that would take the focus away from whoever just pressed it.
  button.setAttribute("aria-disabled", "true");
  // For whoever comes back to the button. The announcement is for right now.
  button.setAttribute("aria-description", label);
  announce(label, button);
}

// Enter in a field presses the form's button too, so this also stops that.
window.addEventListener(
  "click",
  (event) => {
    const target = event.target as Element;
    if (!target.closest?.('.ink-button[aria-disabled="true"]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  { capture: true },
);

// Last of all, when nothing on the page has kept the form from being sent.
window.addEventListener("submit", ({ defaultPrevented, submitter }) => {
  if (defaultPrevented || !submitter?.matches(".ink-button[data-loading-label]")) return;
  setLoading(submitter, true);
  sent.add(submitter);
});

window.addEventListener("pageshow", ({ persisted }) => {
  if (persisted) for (const button of sent) setLoading(button, false);
});
