// A date field that a person types into or picks from a calendar, in their own
// language. Without a script it is the browser's own date input, which sends the
// same value. With one, the input takes the date as it is written in the page's
// language, and a hidden input of the same name sends it as 2026-12-05. The button
// in the field, hidden until now, opens a calendar in a popover beside it.
//
// The same in HTML, by the date picker's script, and in React.
import { announce } from "./announce.ts";
import { followToggle, release } from "./anchor.ts";
import { setInputValue } from "./input-value.ts";
import {
  type Day,
  type DayProblem,
  addMonths,
  compare,
  dayName,
  dayNumber,
  firstDayOfWeek,
  formatDay,
  fromIso,
  type Limits,
  monthTitle,
  monthWeeks,
  moveFocus,
  parseDay,
  problemWith,
  sameDay,
  toIso,
  today,
  weekdayNames,
} from "./dates.ts";

export interface DatePicker {
  /** As it is sent: 2026-12-05, or nothing while there is no date that can be. */
  value(): string;
  /** Sets it from the form it is sent in, or clears it with "". */
  set(value: string): void;
  /** Puts the field back as it was. */
  destroy(): void;
}

let pickers = 0;

/** The words of the page's own language, where the date picker's markup gives none. */
const defaults = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  badInput: "Enter a date such as {example}",
  rangeUnderflow: "Choose {min} or later",
  rangeOverflow: "Choose {max} or earlier",
  unavailable: "That date cannot be chosen",
};

/** Makes a date picker of `root`, its .ink-date-picker, which holds its input and its button. */
export function enhanceDatePicker(root: HTMLElement): DatePicker | null {
  const found = root.querySelector<HTMLInputElement>("input.ink-input");
  const button = root.querySelector<HTMLButtonElement>("button");
  if (!found || !button || root.hasAttribute("data-ready")) return null;
  const input: HTMLInputElement = found;
  root.setAttribute("data-ready", "");

  const id = input.id || `ink-date-${++pickers}`;
  const was = {
    type: input.getAttribute("type"),
    name: input.getAttribute("name"),
    // A date input in Firefox may not have its value yet, as the page is first read.
    value: input.value || input.defaultValue,
  };
  const limits: Limits = {
    min: fromIso(input.min),
    max: fromIso(input.max),
    unavailable: (root.dataset.unavailableDates ?? "").split(/\s+/).filter(Boolean),
  };
  const locale = () => root.closest("[lang]")?.getAttribute("lang") || navigator.language || "en";
  const words = (key: keyof typeof defaults) =>
    (key in input.dataset ? input.dataset[key] : root.dataset[key]) || defaults[key];

  // React writes its own, so that it can never give the input back its name.
  const given = root.querySelector<HTMLInputElement>('input[type="hidden"]');
  const hidden = given ?? document.createElement("input");
  if (!given) {
    hidden.type = "hidden";
    if (was.name) hidden.name = was.name;
    input.after(hidden);
  }
  input.removeAttribute("name");
  input.type = "text";
  input.autocomplete = "off";

  let chosen: Day | null = null;
  /** What was typed, while it is no date. */
  const show = (day: Day | null) => {
    chosen = day;
    hidden.value = day ? toIso(day) : "";
    // As typing would, so that React and its Field hear a day chosen from the calendar.
    setInputValue(input, day ? formatDay(day, locale()) : "");
    input.setCustomValidity("");
  };

  function messageFor(problem: DayProblem | "badInput"): string {
    const at = (day: Day | null | undefined) => (day ? formatDay(day, locale()) : "");
    return words(problem)
      .replace("{example}", at(today()))
      .replace("{min}", at(limits.min))
      .replace("{max}", at(limits.max));
  }

  /** Reads what is typed. The value is sent only when it is a date that can be chosen. */
  function read(): Day | null {
    const text = input.value.trim();
    const day = text ? parseDay(text, locale()) : null;
    const problem = text && !day ? "badInput" : day && problemWith(day, limits);
    input.setCustomValidity(problem ? messageFor(problem) : "");
    chosen = day;
    hidden.value = day && !problem ? toIso(day) : "";
    return day;
  }

  const typed = () => read();
  const committed = () => {
    const day = read();
    // Written again as the language writes it, keeping what was wrong with it.
    if (day) setInputValue(input, formatDay(day, locale()));
  };
  input.addEventListener("input", typed);
  input.addEventListener("change", committed);

  // The calendar.
  const popover = document.createElement("div");
  popover.id = `${id}-calendar`;
  popover.popover = "auto";
  popover.className = "ink-popover ink-calendar";
  popover.setAttribute("role", "dialog");
  const titleId = `${id}-calendar-title`;
  popover.setAttribute("aria-labelledby", titleId);
  const header = document.createElement("div");
  header.className = "ink-calendar-header";
  const previous = monthButton("previous");
  const next = monthButton("next");
  const title = document.createElement("h2");
  title.id = titleId;
  title.className = "ink-calendar-title";
  header.append(previous, title, next);
  const grid = document.createElement("table");
  grid.className = "ink-calendar-grid";
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-labelledby", titleId);
  popover.append(header, grid);
  root.append(popover);

  function monthButton(which: "previous" | "next"): HTMLButtonElement {
    const each = document.createElement("button");
    each.type = "button";
    each.className = `ink-button ink-icon-button ink-calendar-${which}`;
    each.dataset.variant = "quiet";
    each.dataset.size = "comfortable";
    each.setAttribute("aria-label", words(which === "previous" ? "previousMonth" : "nextMonth"));
    each.addEventListener("click", () => {
      focused = addMonths(focused, which === "previous" ? -1 : 1);
      render();
      sayMonth();
    });
    return each;
  }

  button.hidden = false;
  button.setAttribute("popovertarget", popover.id);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  if (!input.id) input.id = id;

  let focused: Day = today();

  function render(): void {
    const language = locale();
    const firstDay = firstDayOfWeek(language);
    title.textContent = monthTitle(focused.year, focused.month, language);
    const head = document.createElement("thead");
    const names = document.createElement("tr");
    for (const { short, long } of weekdayNames(language, firstDay)) {
      const cell = document.createElement("th");
      cell.className = "ink-calendar-weekday";
      cell.scope = "col";
      cell.abbr = long;
      cell.textContent = short;
      names.append(cell);
    }
    head.append(names);
    const body = document.createElement("tbody");
    for (const week of monthWeeks(focused.year, focused.month, firstDay)) {
      const row = document.createElement("tr");
      for (const day of week) {
        const cell = document.createElement("td");
        cell.className = "ink-calendar-cell";
        if (day) {
          const selected = sameDay(day, chosen);
          cell.setAttribute("aria-selected", `${selected}`);
          const each = document.createElement("button");
          each.type = "button";
          each.className = "ink-calendar-day";
          each.dataset.date = toIso(day);
          each.tabIndex = sameDay(day, focused) ? 0 : -1;
          each.textContent = dayNumber(day, language);
          each.setAttribute("aria-label", dayName(day, language));
          if (sameDay(day, today())) each.setAttribute("aria-current", "date");
          if (problemWith(day, limits)) each.setAttribute("aria-disabled", "true");
          cell.append(each);
        }
        row.append(cell);
      }
      body.append(row);
    }
    grid.replaceChildren(head, body);
  }

  /** Another month is shown: said without moving the focus, as the page's news is. */
  const sayMonth = () => announce(title.textContent ?? "", popover);

  const focusDay = () =>
    grid.querySelector<HTMLButtonElement>(`[data-date="${toIso(focused)}"]`)?.focus();

  grid.addEventListener("keydown", (event) => {
    const rtl = getComputedStyle(root).direction === "rtl";
    const to = moveFocus(focused, event.key, {
      shift: event.shiftKey,
      rtl,
      firstDay: firstDayOfWeek(locale()),
    });
    if (!to) return;
    event.preventDefault();
    const shown = to.year === focused.year && to.month === focused.month;
    focused = to;
    if (shown) {
      for (const each of grid.querySelectorAll<HTMLButtonElement>("[data-date]")) {
        each.tabIndex = each.dataset.date === toIso(to) ? 0 : -1;
      }
    } else {
      render();
      sayMonth();
    }
    focusDay();
  });

  grid.addEventListener("click", (event) => {
    const each = (event.target as Element).closest<HTMLButtonElement>("[data-date]");
    if (!each || each.getAttribute("aria-disabled") === "true") return;
    show(fromIso(each.dataset.date!));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    popover.hidePopover();
  });

  function opening(event: Event): void {
    const open = (event as ToggleEvent).newState === "open";
    followToggle(popover, button, open, { side: "below" });
    if (!open) return;
    const start = chosen ?? read() ?? today();
    focused =
      limits.min && compare(start, limits.min) < 0
        ? limits.min
        : limits.max && compare(start, limits.max) > 0
          ? limits.max
          : start;
    render();
  }
  const opened = (event: Event) => {
    if ((event as ToggleEvent).newState === "open") focusDay();
  };
  popover.addEventListener("beforetoggle", opening);
  popover.addEventListener("toggle", opened);

  const at = was.value || hidden.value;
  const first = fromIso(at) ?? (at ? parseDay(at, locale()) : null);
  if (first) show(first);
  else hidden.value = "";

  return {
    value: () => hidden.value,
    set(value) {
      show(fromIso(value));
      if (chosen) read();
    },
    destroy() {
      input.removeEventListener("input", typed);
      input.removeEventListener("change", committed);
      release(popover);
      popover.remove();
      if (!given) hidden.remove();
      input.setCustomValidity("");
      if (was.type) input.setAttribute("type", was.type);
      if (was.name) input.setAttribute("name", was.name);
      setInputValue(input, hidden.value);
      button.hidden = true;
      root.removeAttribute("data-ready");
    },
  };
}
