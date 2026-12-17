/** A screen reader first has to notice the region, and then that its text changes. */
const noticed = 100;
/** Gone after that, so that nobody comes across it while they read the page. */
const readOut = 5000;

/**
 * Read out, and not seen. It is set here and not in a stylesheet, since an app may load
 * the styles of single components alone.
 */
const unseen =
  "position: fixed; inset: 0 auto auto 0; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap";

/**
 * Has a screen reader say what happened to a control, without moving the focus.
 * It is said inside the control's dialog, if it is in one: the page behind an
 * open dialog is silent.
 */
export function announce(message: string, control: Element): void {
  const region = document.createElement("div");
  region.style.cssText = unseen;
  region.setAttribute("role", "status");
  (control.closest("dialog, [role=dialog], [role=alertdialog]") ?? document.body).append(region);
  setTimeout(() => (region.textContent = message), noticed);
  setTimeout(() => region.remove(), readOut);
}
