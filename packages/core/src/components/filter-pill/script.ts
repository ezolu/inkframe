// Keeps a filter pill's panel beside it, and has the pill show the choice that is
// made in it. On a phone a panel that is a <dialog> comes up from the bottom as a
// sheet instead, over the page, which holds the focus until it closes. Without
// this script the panel still opens (popovertarget), and its form sends the
// choice. Pills that are added later need nothing more.
import { followToggle, triggerOf } from "../../anchor.ts";
import { narrowScreen, openSheet } from "../../overlay.ts";

const panels = ".ink-filter-pill-panel[popover]";

document.addEventListener(
  "beforetoggle",
  (event) => {
    const panel = event.target;
    if (!(panel instanceof HTMLElement) || !panel.matches(panels)) return;
    followToggle(panel, triggerOf(panel), (event as ToggleEvent).newState === "open", {
      side: "below",
    });
  },
  true,
);

// Opened, the focus goes to the choice that is made, as it would by Tab into the
// group, and not to the first of them, where a dialog would put it.
document.addEventListener(
  "toggle",
  (event) => {
    const panel = event.target;
    if (!(panel instanceof HTMLElement) || !panel.matches(panels)) return;
    if ((event as ToggleEvent).newState === "open") focusChoice(panel);
  },
  true,
);

/** Puts the focus on the choice that is made in a panel. */
export function focusChoice(panel: HTMLElement): void {
  const radio = "input[type=radio]";
  (
    panel.querySelector<HTMLElement>(`${radio}:checked`) ?? panel.querySelector<HTMLElement>(radio)
  )?.focus();
}

/** Has a pill show what its panel has chosen, and whether that filters anything. */
export function showChoice(panel: HTMLElement): void {
  const pill = triggerOf(panel);
  const radios = [...panel.querySelectorAll<HTMLInputElement>("input[type=radio]")];
  const chosen = radios.find((radio) => radio.checked) ?? radios[0];
  if (!pill || !chosen) return;
  const value = pill.querySelector(".ink-filter-pill-value");
  const label = chosen.labels?.[0]?.textContent?.trim() ?? chosen.value;
  if (value) value.textContent = label;
  pill.toggleAttribute("data-active", chosen !== radios[0]);
}

document.addEventListener("change", (event) => {
  const panel = (event.target as Element).closest?.<HTMLElement>(panels);
  if (panel) showChoice(panel);
});

// On a phone, the pill opens its panel as a sheet, and not as the popover its
// popovertarget would. Cancelling the click stops the popover.
document.addEventListener("click", (event) => {
  const pill = (event.target as Element).closest?.<HTMLElement>(".ink-filter-pill[popovertarget]");
  if (!pill || event.defaultPrevented || !matchMedia(narrowScreen).matches) return;
  const panel = document.getElementById(pill.getAttribute("popovertarget")!);
  if (!(panel instanceof HTMLDialogElement)) return;
  event.preventDefault();
  openSheet(panel, pill);
  focusChoice(panel);
});

/** Closes a panel, whether it is open beside its pill or as a sheet. */
export function closePanel(panel: HTMLElement): void {
  if (panel instanceof HTMLDialogElement && panel.open) panel.close();
  if (panel.matches(":popover-open")) panel.hidePopover();
}
