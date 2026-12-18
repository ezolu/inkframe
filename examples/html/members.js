// Narrows the members to those that match the search and the filter, as a person
// types and chooses, and says how many there are without moving the focus. Without
// this script, the form sends both to the page, as it would to a real app's server.
import { announce } from "./inkframe/announce.js";
import { showChoice } from "./inkframe/components/filter-pill/script.js";
import { say } from "./language.js";

const form = document.querySelector("#find");
const results = document.querySelector("#results");
const noResults = document.querySelector("#no-results");
const panel = document.querySelector("#status-filter");
const rows = [...results.querySelectorAll("tbody tr")];

/** Fills the form from the address, as the page would come back from a server. */
const asked = new URLSearchParams(location.search);
form.elements.q.value = asked.get("q") ?? "";
for (const radio of form.elements.status)
  radio.checked = radio.value === (asked.get("status") ?? "");
showChoice(panel);

function narrow(tell) {
  const words = form.elements.q.value.trim().toLocaleLowerCase();
  const status = form.elements.status.value;
  let count = 0;
  for (const row of rows) {
    const name = row.querySelector("th").textContent.toLocaleLowerCase();
    row.hidden = !name.includes(words) || (status !== "" && row.dataset.status !== status);
    if (!row.hidden) count++;
  }
  results.hidden = count === 0;
  noResults.hidden = count > 0;
  if (tell) {
    const message =
      count === 0
        ? say("No members match")
        : say(count === 1 ? "1 member" : "{count} members").replace("{count}", count);
    announce(message, form);
  }
}

form.addEventListener("input", () => narrow(true));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  panel.hidePopover();
  narrow(true);
});
form.addEventListener("reset", () =>
  // After the browser has put every field back.
  setTimeout(() => {
    showChoice(panel);
    narrow(true);
    form.elements.q.focus();
  }),
);
narrow(false);
