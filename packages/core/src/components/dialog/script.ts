// Opens a dialog, a drawer or a bottom sheet from the button whose data-ink-opens
// names its id. What closes it is the page's own: Escape, and the buttons of its
// form, which has method="dialog". Dialogs that are added later need nothing more.
import { openModal, requireChoice } from "../../overlay.ts";

const setUp = new WeakSet<HTMLDialogElement>();

/** Sets up one dialog. Opening it does so too, for one that came after this script. */
export function setUpDialog(dialog: HTMLDialogElement): void {
  if (setUp.has(dialog)) return;
  setUp.add(dialog);
  if (dialog.hasAttribute("data-ink-require-choice")) requireChoice(dialog);
}

/** Opens a dialog, and gives the focus back to `trigger` when it closes. */
export function openDialog(dialog: HTMLDialogElement, trigger?: Element | null): void {
  setUpDialog(dialog);
  openModal(dialog, trigger);
}

for (const dialog of document.querySelectorAll<HTMLDialogElement>("dialog.ink-dialog")) {
  setUpDialog(dialog);
}

document.addEventListener("click", (event) => {
  const trigger = (event.target as Element).closest?.("[data-ink-opens]");
  if (!trigger) return;
  const dialog = document.getElementById(trigger.getAttribute("data-ink-opens")!);
  if (dialog instanceof HTMLDialogElement) openDialog(dialog, trigger);
});
