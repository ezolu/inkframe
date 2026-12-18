// The keys of a menu, in HTML and in React alike: the arrows, Home and End move
// between its items, typing goes to the item that starts so, and Tab leaves it.
// Escape is the popover's own, which closes it.

const itemSelector = '[role="menuitem"]:not([aria-disabled="true"]):not([disabled])';

/** The items a person can reach. */
export function menuItems(menu: HTMLElement): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>(itemSelector)];
}

/** Moves the focus to the first or the last item. */
export function focusItem(menu: HTMLElement, which: "first" | "last"): void {
  const items = menuItems(menu);
  (which === "first" ? items[0] : items.at(-1))?.focus();
}

const typed = new WeakMap<HTMLElement, { text: string; at: number }>();

/** Answers a key pressed in an open menu. */
export function menuKeydown(menu: HTMLElement, event: KeyboardEvent): void {
  const items = menuItems(menu);
  const at = items.indexOf(document.activeElement as HTMLElement);
  const go = (index: number) => {
    event.preventDefault();
    items[(index + items.length) % items.length]?.focus();
  };
  if (event.key === "ArrowDown") go(at + 1);
  else if (event.key === "ArrowUp") go(at < 0 ? -1 : at - 1);
  else if (event.key === "Home") go(0);
  else if (event.key === "End") go(-1);
  else if (event.key === "Tab") {
    // The focus goes back to the trigger, the menu's place in the page.
    event.preventDefault();
    menu.hidePopover();
  } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const last = typed.get(menu);
    const text = (last && event.timeStamp - last.at < 600 ? last.text : "") + event.key;
    typed.set(menu, { text, at: event.timeStamp });
    // A letter typed again and again goes on to the next item that starts with it.
    const again = text.split("").every((letter) => letter === text[0]);
    const sought = (again ? text[0]! : text).toLocaleLowerCase();
    const starts = (item: HTMLElement) =>
      item.textContent!.trim().toLocaleLowerCase().startsWith(sought);
    const from = again ? at + 1 : Math.max(at, 0);
    const found = [...items.slice(from), ...items.slice(0, from)].find(starts);
    if (found) {
      event.preventDefault();
      found.focus();
    }
  }
}

/** Opens the menu from its trigger with the arrows: Down at the first item, Up at the last. */
export function triggerKeydown(menu: HTMLElement, event: KeyboardEvent): void {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  const which = event.key === "ArrowDown" ? "first" : "last";
  if (!menu.matches(":popover-open")) menu.showPopover();
  focusItem(menu, which);
}
