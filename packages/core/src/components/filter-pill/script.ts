// Keeps a filter pill's panel beside it, and has the pill show the choice that is
// made in it. Without this script the panel still opens (popovertarget), and its
// form sends the choice. Pills that are added later need nothing more.
import { followToggle, triggerOf } from "../../anchor.ts";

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
