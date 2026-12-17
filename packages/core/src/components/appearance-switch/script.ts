// Makes every appearance switch of the page work, and shows it: without this
// script the page follows the system, and the switch stays hidden.
import { getAppearance, onAppearanceChange, setAppearance } from "../../appearance.ts";

const switches = document.querySelectorAll<HTMLElement>(".ink-appearance-switch");

function show(): void {
  for (const group of switches) {
    for (const option of group.querySelectorAll("input")) {
      option.checked = option.value === getAppearance();
    }
  }
}

for (const group of switches) {
  group.addEventListener("change", ({ target }) => {
    const { value } = target as HTMLInputElement;
    if (value === "light" || value === "dark" || value === "system") setAppearance(value);
  });
  group.hidden = false;
}
onAppearanceChange(show);
show();
