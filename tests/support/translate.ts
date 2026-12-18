import type { Translation } from "../../examples/component-record.ts";

declare global {
  interface Window {
    /** The texts of this page that the record has no translation of. */
    untranslated: string[];
  }
}

/**
 * Runs in the page, before anything else. An example is written once, in
 * English, as its readers copy it. With ?language=ar, or &long, each of its
 * texts is replaced as it appears, in the same way for both versions. With
 * &dir=ltr or &dir=rtl, the page reads that way whatever its language.
 */
export function translate(texts: Record<string, Translation>): void {
  const asked = new URLSearchParams(location.search);
  const language = (asked.get("language") ?? "en") as "en" | "ar" | "ur";
  const long = asked.has("long");
  const attributes = [
    ...["alt", "placeholder", "title"],
    ...["aria-description", "aria-label", "aria-placeholder", "aria-valuetext"],
  ];
  const done = new Set<string>();
  window.untranslated = [];
  if (language === "en" && !long && !asked.has("dir")) return;

  function inLanguage(text: string): string {
    const words = text.trim().replace(/\s+/g, " ");
    if (!/\p{L}/u.test(words) || done.has(words)) return text;
    const translation = texts[words];
    if (!translation && language !== "en") window.untranslated.push(words);
    const plain = language === "en" ? words : (translation?.[language] ?? words);
    const result = (long && translation?.long?.[language]) || plain;
    done.add(result);
    return result === words ? text : text.replace(text.trim(), () => result);
  }

  function translatePage(): void {
    const root = document.documentElement;
    if (!root || !document.body) return;
    if (root.lang !== language) root.lang = language;
    const direction = asked.get("dir") ?? (language === "en" ? "ltr" : "rtl");
    if (root.dir !== direction) root.dir = direction;

    const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
      // What is written in a field is its value. It stays as it was typed, as an input's does.
      if (node.parentElement?.closest("script, style, textarea")) continue;
      const text = node.nodeValue ?? "";
      const result = inLanguage(text);
      if (result !== text) node.nodeValue = result;
    }
    for (const name of attributes) {
      for (const element of document.body.querySelectorAll(`[${name}]`)) {
        const text = element.getAttribute(name) ?? "";
        const result = inLanguage(text);
        if (result !== text) element.setAttribute(name, result);
      }
    }
  }

  new MutationObserver(translatePage).observe(document, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: attributes,
  });
}
