// Makes tabs of links to parts of the page. Without this script they stay links,
// and every part is there to be read. Tabs that are added later are set up with
// setUpTabs.

/** Brings a panel's own tab forward. */
const selects = new WeakMap<Element, () => void>();
/** The lists that are set up. A role says nothing: it may have come with the page. */
const setUp = new WeakSet<Element>();
let ids = 0;

/** What the end of an address names. The browser has no :target yet when this script runs. */
function partAt(hash: string): HTMLElement | null {
  const id = hash.slice(1);
  try {
    return document.getElementById(id) ?? document.getElementById(decodeURIComponent(id));
  } catch {
    return null; // A lone % in an address that someone typed.
  }
}

/** Scrolls the tabs sideways until one is seen whole, and leaves the page where it is. */
function reveal(list: Element, tab: Element): void {
  const [around, box] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
  const before = Math.min(0, box.left - around.left);
  const after = Math.max(0, box.right - around.right);
  list.scrollLeft += before || after;
}

/** Sets up one group of tabs. Shows the part that the address names, or the first. */
export function setUpTabs(tabs: Element): void {
  const list = tabs.querySelector(":scope > .ink-tab-list");
  if (!list || setUp.has(list)) return;
  setUp.add(list);
  const parts = [...list.querySelectorAll<HTMLAnchorElement>(".ink-tab")].flatMap((tab) => {
    const panel = partAt(tab.hash);
    return panel ? [{ tab, panel }] : [];
  });

  function select(chosen: Element): void {
    for (const { tab, panel } of parts) {
      const selected = tab === chosen;
      tab.ariaSelected = String(selected);
      tab.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
    }
    reveal(list!, chosen);
  }

  list.role = "tablist";
  for (const { tab, panel } of parts) {
    tab.role = "tab";
    tab.id ||= `ink-tab-${++ids}`;
    tab.setAttribute("aria-controls", panel.id);
    panel.role = "tabpanel";
    panel.tabIndex = 0;
    panel.setAttribute("aria-labelledby", tab.id);
    selects.set(panel, () => select(tab));
    tab.addEventListener("click", (event) => {
      // To a new tab or window of the browser, it goes as any link does.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(tab);
    });
  }

  list.addEventListener("keydown", (event) => {
    const { key, ctrlKey, metaKey, shiftKey, altKey } = event as KeyboardEvent;
    const at = parts.findIndex(({ tab }) => tab === event.target);
    if (at < 0 || ctrlKey || metaKey || shiftKey || altKey) return;
    const onwards = getComputedStyle(list).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    const last = parts.length - 1;
    let to = at;
    if (key === "Home") to = 0;
    else if (key === "End") to = last;
    else if (key === onwards) to = at === last ? 0 : at + 1;
    else if (key === "ArrowLeft" || key === "ArrowRight") to = at === 0 ? last : at - 1;
    // Space would scroll the page, as it does on a link.
    else if (key !== " ") return;
    event.preventDefault();
    const { tab } = parts[to]!;
    select(tab);
    tab.focus();
  });

  const named = partAt(location.hash);
  const first = parts.find(({ panel }) => panel.contains(named)) ?? parts[0];
  if (first) select(first.tab);
}

for (const tabs of document.querySelectorAll(".ink-tabs")) setUpTabs(tabs);

/** Shows every panel that something is in, the outermost first. */
function bringForward(inside: Element | null): void {
  const around: (() => void)[] = [];
  for (let up = inside; up; up = up.parentElement) around.unshift(selects.get(up) ?? (() => {}));
  for (const select of around) select();
}

// A link elsewhere on the page may lead into a panel that is not shown.
window.addEventListener("hashchange", () => {
  const target = partAt(location.hash);
  bringForward(target);
  target?.scrollIntoView();
});

// A form that is not valid goes to the first control that is wrong, which may be in a
// panel that is not shown. On the window, so that it is there before anything on the
// page gives it the focus. An invalid event does not bubble.
window.addEventListener(
  "invalid",
  ({ target }) => {
    const control = target as HTMLInputElement;
    const first = [...(control.form?.elements ?? [])].find(
      (each) =>
        (each as HTMLInputElement).willValidate && !(each as HTMLInputElement).validity.valid,
    );
    if (!first || first === control) bringForward(control);
  },
  { capture: true },
);
