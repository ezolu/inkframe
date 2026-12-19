// Shows that something went well, from the template of the page, in its language.
import { showToast } from "./inkframe/components/toast/script.js";
import { say } from "./language.js";

/** A toast with a title, and a line more if there is one, such as what was sent where. */
export function toast(title, text) {
  const made = document.querySelector("template#toast").content.firstElementChild.cloneNode(true);
  made.querySelector(".ink-toast-title").textContent = say(title);
  const more = made.querySelector(".ink-toast-text");
  if (text) more.textContent = text;
  else more.remove();
  made.querySelector(".ink-toast-dismiss").setAttribute("aria-label", say("Dismiss"));
  showToast(made);
}
