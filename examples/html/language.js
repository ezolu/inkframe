// Puts the app's name in each page, from its theme, and the page in the language that
// the person picked. A real app's server would send both with the page. This one is files
// alone, so the page does it itself.
import words from "./app/words.json" with { type: "json" };
import theme from "./theme/theme.json" with { type: "json" };

const place = "tansy-lane-language";
const attributes = [
  ...["aria-label", "data-loading-label", "data-value-missing"],
  ...["data-type-mismatch", "data-custom-error"],
];
/** The English of each text and attribute, to go back to. */
const english = new Map();

function translate(key, text, language, write) {
  if (!english.has(key)) english.set(key, text.trim().replace(/\s+/g, " "));
  const original = english.get(key);
  if (!original) return;
  const result = language === "en" ? original : words[original]?.[language];
  if (!result) throw new Error(`No ${language} for "${original}"`);
  write(text.replace(text.trim(), () => result));
}

function show(language) {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "en" ? "ltr" : "rtl";
  translate(document, document.title, language, (text) => (document.title = text));

  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    // What a person typed, the app's name, and that of a language in itself stay as they are.
    if (node.parentElement.closest("script, bdi, .ink-app-name, [lang]:not(html)")) continue;
    translate(node, node.nodeValue, language, (text) => (node.nodeValue = text));
  }
  for (const name of attributes) {
    for (const element of document.querySelectorAll(`[${name}]`)) {
      const attribute = element.getAttributeNode(name);
      translate(attribute, attribute.value, language, (text) => (attribute.value = text));
    }
  }
}

for (const name of document.querySelectorAll(".ink-app-name")) name.append(theme.name);

const picked = localStorage.getItem(place) ?? "en";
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
  english.set(document, english.get(heading.firstChild));
  document.title = heading.textContent;
}

/** A text that a script writes, in the language of the page. */
export function say(text) {
  const language = document.documentElement.lang;
  return language === "en" ? text : words[text][language];
}
