// A dropdown menu: a native popover of role="menu", opened by the button whose
// popovertarget names its id. This script moves the focus into it and between its
// items, keeps it beside its button, and closes it once an item is chosen. Menus
// that are added later need nothing more.
import { followToggle, triggerOf } from "../../anchor.ts";
import { focusItem, menuKeydown, triggerKeydown } from "../../menu-keys.ts";

const isMenu = (element: EventTarget | null): element is HTMLElement =>
  element instanceof HTMLElement && element.matches(".ink-menu[popover]");

document.addEventListener(
  "beforetoggle",
  (event) => {
    const menu = event.target;
    if (!isMenu(menu)) return;
    const open = (event as ToggleEvent).newState === "open";
    followToggle(menu, triggerOf(menu), open, { side: "below" });
    // Its first item, unless the arrow that opened it chose the last.
    if (open)
      requestAnimationFrame(() => {
        if (!menu.contains(document.activeElement)) focusItem(menu, "first");
      });
  },
  true,
);

document.addEventListener("keydown", (event) => {
  const at = event.target as Element;
  const menu = at.closest?.(".ink-menu[popover]");
  if (isMenu(menu)) return menuKeydown(menu, event);
  const opens = at.getAttribute?.("popovertarget");
  const target = opens ? document.getElementById(opens) : null;
  if (isMenu(target)) triggerKeydown(target, event);
});

document.addEventListener("click", (event) => {
  const item = (event.target as Element).closest?.('[role="menuitem"]');
  const menu = item?.closest(".ink-menu[popover]") ?? null;
  if (isMenu(menu) && item!.getAttribute("aria-disabled") !== "true") menu.hidePopover();
});
