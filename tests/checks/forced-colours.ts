import { expect, type Page, test } from "@playwright/test";
import { usedArea } from "../support/areas.ts";
import { openExample } from "../support/example.ts";
import { type Area, distance, Picture } from "../support/pixels.ts";
import { looksOf } from "../support/records.ts";
import { perform } from "../support/steps.ts";
import { hiddenFocus } from "./focus.ts";
import type { Check } from "./index.ts";

/** What a control says of itself, by how HTML or React marks it. */
const states = {
  current: "[aria-current]:not([aria-current=false])",
  selected:
    "input:checked, input[type=checkbox]:indeterminate, [aria-selected=true], [aria-checked=true], [aria-checked=mixed]",
  invalid: "[aria-invalid=true]",
  disabled: ":disabled, [aria-disabled=true], [data-disabled][role]",
};
type State = keyof typeof states;

/** How far outside a control its state may show. */
const outside = 8;
/** As many CSS pixels as a short line has, and enough steps of 256 that anyone sees it. */
const needed = 20;
const apart = 64;

/**
 * Windows and some browsers let a person choose every colour, and then take away the
 * fills and the shadows of a page. Each state is taken off its control here, in those
 * colours: a control that looks the same without it does not show it.
 */
export const forcedColoursCheck: Check = async (page, record, version) => {
  // By its name, and not by what it does: a browser that stopped forcing them must fail.
  const safari = page.context().browser()?.browserType().name() === "webkit";
  test.skip(safari, "Safari has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  await openExample(page, record.name, version);
  expect(await forces(page), "the browser forces colours").toBe(true);

  const lost: string[] = [];
  for (const { name, view, steps } of looksOf(record)) {
    await openExample(page, record.name, version, view);
    await perform(page, steps);
    for (const state of Object.keys(states) as State[]) {
      const before = await Picture.of(page, await usedArea(page));
      const controls = await without(page, state);
      if (controls.length === 0) continue;
      const after = await Picture.of(page, before.area);
      for (const { what, area } of controls) {
        const shown = changed(before, after, area);
        if (shown >= needed) continue;
        lost.push(
          `${name}: ${what.slice(0, 120)} is ${state}, which changes ${Math.round(shown)} pixels`,
        );
      }
    }
  }
  expect(lost, "states that forced colours take away").toEqual([]);
  expect(await hiddenFocus(page, record, version, "light"), "focus that they take away").toEqual(
    [],
  );
};

async function forces(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const chosen = "rgb(18, 52, 86)";
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.color = chosen;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color !== chosen;
  });
}

/** Takes a state off every control that has it, and says which those are. */
async function without(page: Page, state: State): Promise<{ what: string; area: Area }[]> {
  return page.evaluate(
    ({ state, selector }) => {
      const having = [...document.body.querySelectorAll<HTMLElement>(selector)]
        .filter((element) => !element.closest("[aria-hidden=true]"))
        .map((element) => {
          // A transparent control is drawn by its label.
          const label = getComputedStyle(element).opacity === "0" && element.closest("label");
          const { x, y, width, height } = (label || element).getBoundingClientRect();
          const [what = ""] = (element.cloneNode(false) as Element).outerHTML.split("</");
          return { element, what, area: { x, y, width, height } };
        })
        .filter(({ element, area }) => area.width > 1 && element.checkVisibility());

      for (const { element } of having) {
        if (state === "current") element.removeAttribute("aria-current");
        if (state === "invalid") element.removeAttribute("aria-invalid");
        if (state === "selected") {
          if (element instanceof HTMLInputElement) element.checked = element.indeterminate = false;
          else if (element.hasAttribute("aria-checked")) element.ariaChecked = "false";
          else element.ariaSelected = "false";
        }
        if (state === "disabled") {
          for (const off of [element, element.closest("fieldset[disabled]")]) {
            for (const name of ["disabled", "aria-disabled", "data-disabled"]) {
              off?.removeAttribute(name);
            }
          }
        }
      }
      return having.map(({ what, area }) => ({ what, area }));
    },
    { state, selector: states[state] },
  );
}

/** How much changed in and around an area, in CSS pixels. */
function changed(before: Picture, after: Picture, { x, y, width, height }: Area): number {
  const around = {
    ...{ x: x - outside, y: y - outside },
    ...{ width: width + 2 * outside, height: height + 2 * outside },
  };
  let dots = 0;
  after.eachDot(around, (colour, across, down) => {
    const was = before.at(across, down);
    if (colour !== was && distance(was, colour) >= apart) dots++;
  });
  return dots / after.scale ** 2;
}
