// Shows that something went well, from the template of the page, in its language.
import { showToast } from "./inkframe/components/toast/script.js";
import { translate } from "./language.js";

/** A toast with a title, and a line more if there is one, such as what was sent where. */
export function toast(title, text) {
  const made = document.querySelector("template#toast").content.firstElementChild.cloneNode(true);
  made.querySelector(".ink-toast-title").textContent = title;
  made.querySelector(".ink-toast-dismiss").setAttribute("aria-label", "Dismiss");
  // Made in English, so that it follows when the person changes the language.
  translate(made);
  const more = made.querySelector(".ink-toast-text");
  if (text) more.textContent = text;
  else more.remove();
  showToast(made);
}
