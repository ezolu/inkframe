// Keys to press together, named as the person's own keyboard names them. A kbd
// with the class ink-shortcut and data-keys, such as "Mod+K", shows them: Mod is
// Command on Apple's computers and Control elsewhere. What it holds before the
// script runs, such as Ctrl and K, is what a page without the script shows.

/** One key, as it is seen and as a screen reader says it. */
export interface ShortcutKey {
  shown: string;
  said: string;
}

const apple: Record<string, ShortcutKey> = {
  mod: { shown: "⌘", said: "Command" },
  ctrl: { shown: "⌃", said: "Control" },
  alt: { shown: "⌥", said: "Option" },
  shift: { shown: "⇧", said: "Shift" },
};
const others: Record<string, ShortcutKey> = {
  mod: { shown: "Ctrl", said: "Control" },
  ctrl: { shown: "Ctrl", said: "Control" },
  alt: { shown: "Alt", said: "Alt" },
  shift: { shown: "Shift", said: "Shift" },
};

/** The keys of a shortcut such as "Mod+Shift+K", on Apple's computers or another. */
export function shortcutKeys(keys: string, onApple: boolean): ShortcutKey[] {
  return keys.split("+").map((key) => {
    const known = (onApple ? apple : others)[key.toLowerCase()];
    if (known) return known;
    const named = key.length === 1 ? key.toUpperCase() : key;
    return { shown: named, said: named };
  });
}

/** Whether the person is on a Mac, an iPhone or an iPad. */
export function onApple(): boolean {
  const browser = globalThis.navigator as
    | (Navigator & { userAgentData?: { platform: string } })
    | undefined;
  return /mac|iphone|ipad/i.test(browser?.userAgentData?.platform ?? browser?.platform ?? "");
}

/** Fills a kbd with the class ink-shortcut with the keys its data-keys names. */
export function showShortcut(shortcut: HTMLElement, apple: boolean = onApple()): void {
  const keys = shortcut.dataset.keys;
  if (!keys) return;
  shortcut.replaceChildren(
    ...shortcutKeys(keys, apple).flatMap(({ shown, said }, index) => {
      const key = document.createElement("kbd");
      key.className = "ink-shortcut-key";
      if (shown === said) key.textContent = shown;
      else {
        // A symbol such as ⌘ is not said well, so its name is said instead.
        const symbol = document.createElement("span");
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = shown;
        const name = document.createElement("span");
        name.className = "ink-shortcut-said";
        name.textContent = said;
        key.append(symbol, name);
      }
      if (index === 0) return [key];
      // Said between the keys, so that they are not read as one word.
      const plus = document.createElement("span");
      plus.className = "ink-shortcut-said";
      plus.textContent = "+";
      return [plus, key];
    }),
  );
}

function showAll() {
  for (const shortcut of document.querySelectorAll<HTMLElement>(".ink-shortcut[data-keys]")) {
    showShortcut(shortcut);
  }
}

// Not on a server, where React may render a page that uses shortcutKeys.
if (globalThis.document) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showAll);
  else showAll();
}
