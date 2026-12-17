/** A screen reader first has to notice the region, and then that its text changes. */
const noticed = 100;
/** Gone after that, so that nobody comes across it while they read the page. */
const readOut = 5000;

/**
 * Has a screen reader say what happened to a control, without moving the focus.
 * It is said inside the control's dialog, if it is in one: the page behind an
 * open dialog is silent.
 */
export function announce(message: string, control: Element): void {
  const region = document.createElement("div");
  region.className = "ink-announcement";
  region.setAttribute("role", "status");
  (control.closest("dialog, [role=dialog], [role=alertdialog]") ?? document.body).append(region);
  setTimeout(() => (region.textContent = message), noticed);
  setTimeout(() => region.remove(), readOut);
}
