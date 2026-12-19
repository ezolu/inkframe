// Puts the app's name in each page, from its theme, and the page in the language that
// the person picked. A real app's server would send both with the page. This one is files
// alone, so the page does it itself.
import words from "./app/words.json" with { type: "json" };
import theme from "./theme/theme.json" with { type: "json" };

const place = "tansy-lane-language";
const languages = ["en", "ar", "ur"];
const attributes = [
  ...["aria-label", "aria-description", "data-loading-label", "data-value-missing"],
  ...["data-type-mismatch", "data-custom-error"],
];

/** The English of each translation, for a text that a script wrote in the page's language. */
const englishOf = new Map(
  Object.entries(words).flatMap(([text, each]) => [
    [each.ar, text],
    [each.ur, text],
  ]),
);
/**
 * What each text and attribute is in English, and what it was last written as. An
 * attribute is kept with its element, since a browser may forget the attribute's own node.
 */
const written = new WeakMap();

/** A text that a script writes, in the language of the page. */
export function say(text) {
  return words[text]?.[document.documentElement.lang] ?? text;
}

function translateOne(node, name, text, write) {
  const now = text.trim().replace(/\s+/g, " ");
  if (!now) return;
  if (!written.has(node)) written.set(node, {});
  const last = written.get(node)[name];
  const english = last?.now === now ? last.english : (englishOf.get(now) ?? now);
  const next = say(english);
  written.get(node)[name] = { english, now: next };
  if (next !== now) write(text.replace(text.trim(), () => next));
}

/**
 * Puts a part of the page in its language, such as one that a script has just made in
 * English. What words.json does not have, such as what a person typed, stays as it is.
 */
export function translate(part) {
  const texts = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    // What a person typed, the app's name, and that of a language in itself stay as they are.
    if (node.parentElement.closest("script, bdi, .ink-app-name, [lang]:not(html)")) continue;
    translateOne(node, "text", node.nodeValue, (text) => (node.nodeValue = text));
  }
  for (const name of attributes) {
    for (const element of part.querySelectorAll(`[${name}]`)) {
      translateOne(element, name, element.getAttribute(name), (text) =>
        element.setAttribute(name, text),
      );
    }
  }
}

function show(language) {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "en" ? "ltr" : "rtl";
  translateOne(document, "title", document.title, (text) => (document.title = text));
  translate(document.body);
}

// The pages have the name written out too, for who has no scripts.
for (const name of document.querySelectorAll(".ink-app-name")) {
  name.replaceChildren(name.querySelector(".ink-app-name-logo"), theme.name);
}

const kept = localStorage.getItem(place);
const picked = languages.includes(kept) ? kept : "en";
show(picked);

const picker = document.querySelector("#language");
if (picker) {
  picker.value = picked;
  picker.addEventListener("change", () => {
    localStorage.setItem(place, picker.value);
    show(picker.value);
  });
}

/** Has the title say which step this is, when one takes the place of another. */
export function retitle(heading) {
  document.title = heading.textContent;
}
