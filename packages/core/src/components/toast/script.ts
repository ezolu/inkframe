// Brief news of what just happened, such as a saved change, in a corner of the screen.
// A screen reader says it as it comes, and the focus stays where it was. One that
// offers an action, or says that something failed, stays until it is dismissed, since
// nobody can be sure of reading it in time. Another goes after a while, but not while
// the pointer or the focus is on it.
//
// A button with data-ink-toast, naming the id of a template that holds a toast, shows
// that toast when it is pressed. For anything else the app calls showToast.
import { urgencyOf } from "../../status.ts";
import { announce } from "../../announce.ts";
import { keepToastsOnTop } from "../../overlay.ts";

/** Long enough to read a sentence or two, twice. */
export const toastLasts = 6000;

/**
 * Shows a toast in the page's toaster, which is made if the page has none.
 * Returns what dismisses it.
 */
export function showToast(toast: HTMLElement): () => void {
  const toaster = toasterOf(document);
  toaster.append(toast);
  return keepToast(toast, () => toast.remove()).dismiss;
}

/**
 * Has a toast that is on the page said, timed and dismissed. The dismissal is the
 * caller's, so that React can take the toast away itself. Returns what dismisses it,
 * and what only stops watching it.
 */
export function keepToast(
  toast: HTMLElement,
  remove: () => void,
): { dismiss: () => void; stop: () => void } {
  const status = toast.dataset.status;
  keepToastsOnTop();
  announce(
    [...toast.querySelectorAll(".ink-toast-title, .ink-toast-text")]
      .map((part) => part.textContent!.trim())
      .join(". "),
    // From inside the toaster, which leaves a dialog as it closes, as when the toast
    // is shown by the button that closes it: a closed dialog is never read.
    toast.parentElement ?? toast,
    urgencyOf(status),
    toast.parentElement !== null,
  );

  const stays = status === "error" || toast.querySelector(".ink-toast-action") !== null;
  let left = toastLasts;
  let started = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pointed = false;
  /** Where the focus came from, to go back to when the toast goes. */
  let back: Element | null = document.activeElement;

  const run = () => {
    if (stays || timer !== undefined || pointed || toast.contains(document.activeElement)) return;
    if (document.visibilityState === "hidden") return;
    started = Date.now();
    timer = setTimeout(dismiss, left);
  };
  const pause = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    left = Math.max(left - (Date.now() - started), 1000);
  };

  const listeners: [EventTarget, string, (event: Event) => void][] = [
    [toast, "pointerenter", () => ((pointed = true), pause())],
    [toast, "pointerleave", () => ((pointed = false), run())],
    [
      toast,
      "focusin",
      (event) => {
        const from = (event as FocusEvent).relatedTarget as Element | null;
        if (from && !toast.contains(from)) back = from;
        pause();
      },
    ],
    [
      toast,
      "focusout",
      (event) => {
        if (!toast.contains((event as FocusEvent).relatedTarget as Node | null)) setTimeout(run);
      },
    ],
    [
      toast,
      "keydown",
      (event) => {
        if ((event as KeyboardEvent).key !== "Escape") return;
        event.preventDefault();
        dismiss();
      },
    ],
    [
      toast,
      "click",
      (event) => {
        // Its action is done once, and the toast goes with it.
        if ((event.target as Element).closest(".ink-toast-dismiss, .ink-toast-action")) dismiss();
      },
    ],
    [document, "visibilitychange", () => (document.visibilityState === "hidden" ? pause() : run())],
  ];
  for (const [target, type, listener] of listeners) target.addEventListener(type, listener);

  let gone = false;
  function stop() {
    clearTimeout(timer);
    for (const [target, type, listener] of listeners) target.removeEventListener(type, listener);
  }
  function dismiss() {
    if (gone) return;
    gone = true;
    const hadFocus = toast.contains(document.activeElement);
    stop();
    remove();
    if (hadFocus && back instanceof HTMLElement && back.isConnected) back.focus();
  }
  run();
  return { dismiss, stop };
}

/**
 * The page's toaster, which is made if the page has none. It is the script's own, so
 * that it can go into a dialog that opens, and React puts its toasts in it.
 */
export function toasterOf(page: Document, label = "Notifications"): HTMLElement {
  let toaster = page.querySelector<HTMLElement>(".ink-toaster");
  if (toaster) return toaster;
  toaster = page.createElement("section");
  toaster.className = "ink-toaster";
  toaster.setAttribute("aria-label", label);
  page.body.append(toaster);
  return toaster;
}

// Not on a server, where React may render a page that uses keepToast.
globalThis.window?.addEventListener("click", (event) => {
  if (event.defaultPrevented) return;
  const button = (event.target as Element).closest?.<HTMLElement>("[data-ink-toast]");
  const template = document.getElementById(button?.dataset.inkToast ?? "");
  if (!(template instanceof HTMLTemplateElement)) return;
  // Taken out of the template's own document, which no page shows.
  const toast = template.content.firstElementChild;
  if (toast) showToast(document.importNode(toast, true) as HTMLElement);
});
