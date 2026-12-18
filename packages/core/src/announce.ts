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
 * How soon it is said. "polite" waits until the screen reader has finished what it
 * is saying, and suits most news. "assertive" breaks in, and is for what has gone
 * wrong or must be dealt with at once.
 */
export type Urgency = "polite" | "assertive";

/**
 * Has a screen reader say what happened to a control, without moving the focus.
 * It is said inside the control's dialog, if it is in one: the page behind an
 * open dialog is silent. A message that is also shown, such as a toast, is said
 * this way too, so that it is heard once, whenever it was added to the page.
 */
export function announce(
  message: string,
  control: Element,
  urgency: Urgency = "polite",
  /**
   * Said from inside `control` itself, which goes wherever it is moved: the toaster,
   * which goes back to the page as the dialog it was in closes.
   */
  inside = false,
): void {
  const region = document.createElement("div");
  region.style.cssText = unseen;
  region.setAttribute("role", urgency === "assertive" ? "alert" : "status");
  const at = inside
    ? control
    : (control.closest("dialog, [role=dialog], [role=alertdialog]") ?? document.body);
  at.append(region);
  setTimeout(() => (region.textContent = message), noticed);
  setTimeout(() => region.remove(), readOut);
}
