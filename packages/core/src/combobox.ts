// A combobox, in HTML and in React alike: a text input with a datalist, which works
// as the browser's own suggestions without a script. With it, the datalist becomes a
// list of options under the input that typing filters, that the arrows move through
// and that a screen reader counts. The command palette uses it too, with the list
// always shown.
import { announce } from "./announce.ts";
import { setInputValue } from "./input-value.ts";

/** Letters that are written alike in Arabic and in Urdu, or with and without hamza. */
const alike: Record<string, string> = {
  ك: "ک",
  ي: "ی",
  ى: "ی",
  ه: "ہ",
  ة: "ہ",
  أ: "ا",
  إ: "ا",
  آ: "ا",
  ٱ: "ا",
};

/** Text as it is compared: no case, no accents or vowel marks, and alike letters made one. */
function folded(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}|\u0640/gu, "")
    .toLocaleLowerCase()
    .replace(/[كيىهةأإآٱ]/g, (letter) => alike[letter]!)
    .replace(/\s+/g, " ")
    .trim();
}

/** Whether an option's text holds what is typed. Nothing typed matches every option. */
export function matches(option: string, typed: string): boolean {
  return folded(option).includes(folded(typed));
}

export interface Combobox {
  /** Takes the script away again. */
  destroy(): void;
}

let made = 0;

/**
 * Makes a list of options out of the datalist of an `.ink-combobox`. Choosing one
 * puts it in the input, which then sends `input` and `change`, and sends
 * `ink-choose` from the combobox, whose detail is the value. Options, and the
 * `data-state` of loading or error, can change at any time: the list follows them.
 */
export function enhanceCombobox(root: HTMLElement): Combobox {
  const input = root.querySelector<HTMLInputElement>("input")!;
  const datalist = root.querySelector<HTMLDataListElement>("datalist")!;
  const inline = root.hasAttribute("data-inline");
  const own = `ink-combobox-${++made}`;
  const listId = datalist.id || own;

  const popup = document.createElement("div");
  popup.className = "ink-combobox-popup";
  if (!inline) popup.popover = "manual";
  const list = document.createElement("div");
  list.className = "ink-combobox-list";
  list.setAttribute("role", "listbox");
  list.id = `${own}-list`;
  const message = document.createElement("p");
  message.className = "ink-combobox-message";
  popup.append(list, message);
  root.append(popup);

  const label = input.labels?.[0]?.textContent?.trim() || input.getAttribute("aria-label");
  if (label) list.setAttribute("aria-label", label);
  input.removeAttribute("list");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", list.id);
  input.setAttribute("aria-expanded", `${inline}`);
  input.autocomplete = "off";

  let options: HTMLElement[] = [];
  let active: HTMLElement | null = null;
  let composing = false;
  let counting: ReturnType<typeof setTimeout> | undefined;

  const shown = () => options.filter((option) => !option.hidden);
  const isOpen = () => inline || popup.matches(":popover-open");

  const setActive = (option: HTMLElement | null) => {
    active?.removeAttribute("aria-selected");
    active = option;
    if (option) {
      option.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    } else input.removeAttribute("aria-activedescendant");
  };

  const open = () => {
    if (isOpen()) return;
    popup.showPopover();
    input.setAttribute("aria-expanded", "true");
    place();
  };
  const close = () => {
    setActive(null);
    if (inline || !isOpen()) return;
    popup.hidePopover();
    input.setAttribute("aria-expanded", "false");
  };

  // Under the input, as wide as it, and over it where there is no room under it.
  const place = () => {
    if (inline) return;
    const box = input.getBoundingClientRect();
    const room = innerHeight - box.bottom;
    const above = room < Math.min(popup.offsetHeight, 240) && box.top > room;
    popup.style.setProperty("--ink-anchor-x", `${Math.round(box.left)}px`);
    popup.style.setProperty(
      "--ink-anchor-y",
      `${Math.round(above ? box.top - 4 - popup.offsetHeight : box.bottom + 4)}px`,
    );
    popup.style.setProperty("--ink-anchor-width", `${Math.round(box.width)}px`);
  };

  /** What is said under the options: loading, an error or that nothing matches. */
  const status = (): string => {
    const state = root.getAttribute("data-state");
    if (state === "loading") return root.getAttribute("data-loading") ?? "Loading…";
    if (state === "error")
      return root.getAttribute("data-error") ?? "The options could not be loaded";
    return shown().length === 0 ? (root.getAttribute("data-no-results") ?? "No results") : "";
  };

  const count = () => {
    clearTimeout(counting);
    // Once typing pauses, so that it is said once and not at every letter.
    counting = setTimeout(() => {
      const said = status();
      if (said) return announce(said, input);
      const n = shown().length;
      const one = root.getAttribute("data-result") ?? "{count} result";
      const many = root.getAttribute("data-results") ?? "{count} results";
      announce((n === 1 ? one : many).replace("{count}", n.toLocaleString()), input);
    }, 500);
  };

  const filter = () => {
    const typed = root.hasAttribute("data-unfiltered") ? "" : input.value;
    for (const option of options) option.hidden = !matches(option.textContent!, typed);
    if (active?.hidden) setActive(null);
    const said = status();
    message.textContent = said;
    message.hidden = !said;
    root.toggleAttribute("data-empty", shown().length === 0);
    if (isOpen()) requestAnimationFrame(place);
  };

  const build = () => {
    const was = active?.dataset.value;
    options = [...datalist.options].map((source, index) => {
      const option = document.createElement("div");
      option.className = "ink-combobox-option";
      option.setAttribute("role", "option");
      option.id = `${own}-${index}`;
      option.dataset.value = source.value;
      option.textContent = source.label || source.value;
      if (source.disabled) option.setAttribute("aria-disabled", "true");
      return option;
    });
    list.replaceChildren(...options);
    active = null;
    filter();
    setActive(
      options.find((option) => option.dataset.value === was && !option.hidden) ??
        (inline ? first() : null),
    );
  };

  const choose = (option: HTMLElement) => {
    if (option.getAttribute("aria-disabled") === "true") return;
    const value = option.dataset.value!;
    if (!inline) {
      setInputValue(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    // The number of results is old news once one is chosen, even the input's own.
    clearTimeout(counting);
    close();
    filter();
    root.dispatchEvent(new CustomEvent("ink-choose", { bubbles: true, detail: value }));
  };

  const move = (by: 1 | -1) => {
    const reachable = shown().filter((option) => option.getAttribute("aria-disabled") !== "true");
    if (reachable.length === 0) return;
    const at = active ? reachable.indexOf(active) : by === 1 ? -1 : reachable.length;
    setActive(reachable[(at + by + reachable.length) % reachable.length]!);
  };

  const keydown = (event: KeyboardEvent) => {
    // A key that composes a character belongs to the input method, as Enter does then.
    if (composing || event.isComposing || event.keyCode === 229) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen()) {
        open();
        if (event.altKey) return;
      }
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && isOpen() && active) {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape" && !inline) {
      if (isOpen()) {
        event.preventDefault();
        close();
      } else if (input.value) {
        event.preventDefault();
        setInputValue(input, "");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } else if (event.key === "Tab") close();
  };

  const first = () =>
    shown().find((option) => option.getAttribute("aria-disabled") !== "true") ?? null;

  const typed = () => {
    if (composing) return;
    filter();
    // In a command palette, Enter runs the first command that is left.
    setActive(inline ? first() : null);
    if (input.value || inline) {
      open();
      count();
    } else close();
  };

  const compositionstart = () => (composing = true);
  const compositionend = () => {
    composing = false;
    typed();
  };
  // The focus stays in the input while an option is pressed.
  const pointerdown = (event: Event) => event.preventDefault();
  const click = (event: Event) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (option) choose(option);
  };
  const focusout = (event: FocusEvent) => {
    if (!root.contains(event.relatedTarget as Node | null)) close();
  };
  const scrolled = () => {
    // A combobox taken out of the page, as an app takes out a part of it, goes with it.
    if (!root.isConnected) combobox.destroy();
    else if (isOpen()) place();
  };

  input.addEventListener("keydown", keydown);
  input.addEventListener("input", typed);
  input.addEventListener("compositionstart", compositionstart);
  input.addEventListener("compositionend", compositionend);
  root.addEventListener("focusout", focusout);
  list.addEventListener("pointerdown", pointerdown);
  list.addEventListener("click", click);
  addEventListener("scroll", scrolled, { capture: true, passive: true });
  addEventListener("resize", scrolled);
  const watch = new MutationObserver(build);
  watch.observe(datalist, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
  });
  const states = new MutationObserver(filter);
  states.observe(root, { attributeFilter: ["data-state", "data-unfiltered"] });
  build();
  root.setAttribute("data-ink-ready", "");

  const combobox: Combobox = {
    destroy() {
      clearTimeout(counting);
      watch.disconnect();
      states.disconnect();
      input.removeEventListener("keydown", keydown);
      input.removeEventListener("input", typed);
      input.removeEventListener("compositionstart", compositionstart);
      input.removeEventListener("compositionend", compositionend);
      root.removeEventListener("focusout", focusout);
      removeEventListener("scroll", scrolled, { capture: true });
      removeEventListener("resize", scrolled);
      popup.remove();
      for (const name of ["role", "aria-autocomplete", "aria-controls", "aria-expanded"]) {
        input.removeAttribute(name);
      }
      input.removeAttribute("aria-activedescendant");
      input.setAttribute("list", listId);
      root.removeAttribute("data-ink-ready");
    },
  };
  return combobox;
}

/** Sets up every combobox in `within` that is not set up yet. */
export function enhanceAll(within: ParentNode, selector: string): void {
  for (const root of within.querySelectorAll<HTMLElement>(selector)) {
    if (!root.hasAttribute("data-ink-ready")) enhanceCombobox(root);
  }
}

/**
 * Whether a key pressed is a shortcut written as "Mod+K" or "Control+Shift+P". Mod
 * is Command on Apple's computers and Control elsewhere.
 */
export function isShortcut(shortcut: string, event: KeyboardEvent, apple: boolean): boolean {
  const keys = shortcut.split("+").map((key) => key.trim().toLowerCase());
  const key = keys.pop();
  if (!key) return false;
  // A layout that writes no Latin letter there, such as the Arabic one, which writes
  // ن where K is, has the key where it is on an English keyboard.
  const where = /^[a-z]$/.test(key)
    ? `Key${key.toUpperCase()}`
    : /^\d$/.test(key)
      ? `Digit${key}`
      : "";
  const latin = /^[a-z0-9]$/i.test(event.key);
  if (event.key.toLowerCase() !== key && (latin || !where || event.code !== where)) return false;
  const wants = (name: string) =>
    keys.includes(name) || (keys.includes("mod") && name === (apple ? "meta" : "control"));
  return (
    event.metaKey === wants("meta") &&
    event.ctrlKey === wants("control") &&
    event.altKey === wants("alt") &&
    event.shiftKey === wants("shift")
  );
}

/** Whether the page runs on one of Apple's computers, where Mod is Command. */
export const onApple = (): boolean => /Mac|iPhone|iPad/.test(navigator.platform);

/** A shortcut as aria-keyshortcuts says it, and as it is shown: "Meta+K" and "⌘K", or "Control+K" and "Ctrl+K". */
export function describeShortcut(
  shortcut: string,
  apple: boolean,
): { aria: string; shown: string } {
  const keys = shortcut.split("+").map((key) => key.trim());
  const named = keys.map((key) =>
    /^mod$/i.test(key) ? (apple ? "Meta" : "Control") : key.length === 1 ? key.toUpperCase() : key,
  );
  const symbols: Record<string, string> = { Meta: "⌘", Control: "⌃", Alt: "⌥", Shift: "⇧" };
  const short: Record<string, string> = { Control: "Ctrl" };
  return {
    aria: named.join("+"),
    shown: apple
      ? named.map((key) => symbols[key] ?? key).join("")
      : named.map((key) => short[key] ?? key).join("+"),
  };
}
