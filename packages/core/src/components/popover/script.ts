// Keeps a popover beside the button whose popovertarget names its id, and has that
// button say whether it is open. Opening and closing are the browser's own: the
// button, Escape and a click outside. Popovers that are added later need nothing more.
import { followToggle, triggerOf } from "../../anchor.ts";

document.addEventListener(
  "beforetoggle",
  (event) => {
    const popover = event.target;
    if (!(popover instanceof HTMLElement) || !popover.matches(".ink-popover[popover]")) return;
    const open = (event as ToggleEvent).newState === "open";
    followToggle(popover, triggerOf(popover), open, { side: "below" });
  },
  true,
);
