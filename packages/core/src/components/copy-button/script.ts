// Copies a value, such as a command or a key, so that nobody has to select it by
// hand. A button with the class ink-copy-button copies its data-copy, or the text
// of the element whose id its data-copy-from names. A screen reader hears that it
// was copied, or that it was not, in the words of data-copied-label and
// data-failed-label. Where a browser cannot copy, the text is still there to select.
import { announce } from "../../announce.ts";

/** Long enough to see that it worked. */
export const copiedShows = 2000;

const shown = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/** Copies the value, shows and says whether it worked, and returns whether it did. */
export async function copyValue(
  button: HTMLElement,
  value: string,
  copiedLabel: string = button.dataset.copiedLabel ?? "Copied",
  failedLabel: string = button.dataset.failedLabel ?? "Could not copy. Select the text to copy it",
): Promise<boolean> {
  let copied = false;
  try {
    if (!navigator.clipboard) throw new Error("No clipboard");
    await navigator.clipboard.writeText(value);
    copied = true;
  } catch {
    copied = false;
  }
  clearTimeout(shown.get(button));
  button.setAttribute("data-copied", copied ? "" : "failed");
  shown.set(
    button,
    setTimeout(() => button.removeAttribute("data-copied"), copiedShows),
  );
  announce(copied ? copiedLabel : failedLabel, button, copied ? "polite" : "assertive");
  return copied;
}

/** What a button copies, as HTML says it. */
export function valueOf(button: HTMLElement): string {
  const from = button.dataset.copyFrom;
  if (from) return document.getElementById(from)?.textContent ?? "";
  return button.dataset.copy ?? "";
}

// Not on a server, where React may render a page that uses copyValue.
globalThis.window?.addEventListener("click", (event) => {
  if (event.defaultPrevented) return;
  const button = (event.target as Element).closest?.<HTMLElement>(
    ".ink-copy-button[data-copy], .ink-copy-button[data-copy-from]",
  );
  if (button) void copyValue(button, valueOf(button));
});
