// What every overlay of InkFrame does with the focus, in HTML and in React alike: a
// dialog, a drawer or a bottom sheet now, and a popover or a menu later.

/**
 * Gives the focus back to what had it before, once the overlay closes. A browser
 * mostly does so itself for a dialog; not every one does, and not for every overlay.
 */
export function returnFocus(overlay: HTMLElement, to: Element | null): void {
  const back = (event: Event) => {
    // A popover says it opened as well as that it closed.
    if ((event as ToggleEvent).newState === "open") return;
    overlay.removeEventListener("close", back);
    overlay.removeEventListener("toggle", back);
    if (to instanceof HTMLElement && to.isConnected) to.focus();
  };
  overlay.addEventListener("close", back);
  overlay.addEventListener("toggle", back);
}

/**
 * Opens a dialog over the page. The focus moves into it and stays there, the page
 * behind it cannot be used, and the focus goes back to `trigger` when it closes.
 */
export function openModal(
  dialog: HTMLDialogElement,
  trigger: Element | null = document.activeElement,
): void {
  if (dialog.open) return;
  returnFocus(dialog, trigger);
  const release = trapFocus(dialog);
  dialog.addEventListener("close", release, { once: true });
  dialog.addEventListener("close", keepToastsOnTop, { once: true });
  dialog.showModal();
  if (dialog.matches(".ink-dock-more")) followDock(dialog);
  keepToastsOnTop();
}

/** A hidden dock must never leave an invisible modal over the desktop page. */
function followDock(dialog: HTMLDialogElement): void {
  const dock = dialog.closest(".ink-dock");
  const observer = new ResizeObserver(() => {
    if (!dialog.getClientRects().length) dialog.close();
  });
  if (dock) observer.observe(dock);

  // A router or a link to part of this page may keep the same document.
  const navigate = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((event.target as Element).closest("a.ink-sidebar-item[href]")) dialog.close();
  };
  dialog.addEventListener("click", navigate);
  dialog.addEventListener(
    "close",
    () => {
      observer.disconnect();
      dialog.removeEventListener("click", navigate);
    },
    { once: true },
  );
}

/**
 * Toasts stay where they can be seen, pressed and heard. While a dialog is open the
 * page behind it cannot be used, so the toaster goes into the last dialog to open,
 * and into the top layer as a popover, where the dialog does not clip it. It goes
 * back to the page when the dialogs close. Call it when a toast is shown.
 */
export function keepToastsOnTop(): void {
  const top = [...document.querySelectorAll("dialog:modal")].at(-1);
  for (const toaster of document.querySelectorAll<HTMLElement>(".ink-toaster")) {
    if (toaster.matches(":popover-open")) toaster.hidePopover();
    if (!top) {
      toaster.removeAttribute("popover");
      if (toaster.parentElement?.closest("dialog")) document.body.append(toaster);
      continue;
    }
    if (toaster.parentElement !== top) {
      top.append(toaster);
      // Out again as it closes, whatever opened it.
      top.addEventListener("close", keepToastsOnTop, { once: true });
    }
    toaster.popover = "manual";
    toaster.showPopover();
  }
}

/** What Tab stops at. tabindex="-1" takes any of them out. */
const focusable = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "[tabindex]",
]
  .map((each) => `${each}:not([tabindex="-1"])`)
  .join(", ");

/**
 * Whether Tab stops at a control. A group of radios is one stop: the radio that is
 * checked, or the first where none is.
 */
function isStop(control: HTMLElement): boolean {
  if (!control.checkVisibility()) return false;
  if (!(control instanceof HTMLInputElement) || control.type !== "radio" || !control.name) {
    return true;
  }
  const group = [
    ...(control.form ?? (control.getRootNode() as ParentNode)).querySelectorAll<HTMLInputElement>(
      `input[type=radio][name="${CSS.escape(control.name)}"]`,
    ),
  ].filter((radio) => radio.form === control.form && !radio.disabled);
  return control === (group.find((radio) => radio.checked) ?? group[0]);
}

/**
 * Tab goes from the last thing in the overlay to the first, and Shift+Tab back. A
 * browser would otherwise take the focus out to its own buttons, or to nothing.
 * Gives back a function that undoes it.
 */
export function trapFocus(overlay: HTMLElement): () => void {
  const keydown = (event: KeyboardEvent) => {
    // Safari moves the focus with Option+Tab, so that is let through.
    if (event.key !== "Tab" || event.ctrlKey || event.metaKey) return;
    const stops = [...overlay.querySelectorAll<HTMLElement>(focusable)].filter(isStop);
    const [first, last] = [stops[0], stops.at(-1)];
    if (!first || !last) return;
    // Anywhere in a group of radios is at its stop.
    const active = document.activeElement;
    const at =
      active instanceof HTMLInputElement && active.type === "radio"
        ? (stops.find(
            (stop) =>
              stop instanceof HTMLInputElement &&
              stop.type === "radio" &&
              stop.name === active.name &&
              stop.form === active.form,
          ) ?? active)
        : active;
    const to = event.shiftKey
      ? at === first || at === overlay
        ? last
        : null
      : at === last
        ? first
        : null;
    if (!to) return;
    event.preventDefault();
    to.focus();
  };
  overlay.addEventListener("keydown", keydown);
  return () => overlay.removeEventListener("keydown", keydown);
}

/**
 * Escape no longer closes the dialog: the person has to choose one of its actions,
 * as before something is deleted. Gives back a function that undoes it.
 */
export function requireChoice(dialog: HTMLDialogElement): () => void {
  const cancel = (event: Event) => event.preventDefault();
  // Some browsers close a dialog on a second Escape, even when the first was refused.
  const escape = (event: KeyboardEvent) => {
    if (event.key === "Escape") event.preventDefault();
  };
  dialog.addEventListener("cancel", cancel);
  dialog.addEventListener("keydown", escape);
  return () => {
    dialog.removeEventListener("cancel", cancel);
    dialog.removeEventListener("keydown", escape);
  };
}

/**
 * Below the width at which the Ink Frame turns into its phone layout, an overlay that
 * is beside its button on a wider screen comes up from the bottom as a sheet instead.
 */
export const narrowScreen = "(width < 768px)";

/**
 * Opens a dialog that is a popover beside `trigger` on a wide screen as a bottom
 * sheet: over the page, with the focus held in it, as openModal() does. The trigger
 * says it is open until it closes, and a tap on the page around it closes it, as a
 * click outside closes the popover.
 */
export function openSheet(dialog: HTMLDialogElement, trigger: HTMLElement): void {
  if (dialog.open) return;
  if (dialog.matches(":popover-open")) dialog.hidePopover();
  const outside = (event: MouseEvent) => {
    // Until the sheet is drawn, a browser may say that a tap on its scrim is on the page.
    if (event.target !== dialog && event.target !== document.documentElement) return;
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    // A key that clicks a button has no place on the screen.
    if (!inside && event.detail > 0) dialog.close();
  };
  const closed = () => {
    document.removeEventListener("click", outside);
    if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "false");
  };
  document.addEventListener("click", outside);
  dialog.addEventListener("close", closed, { once: true });
  if (trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "true");
  openModal(dialog, trigger);
}
