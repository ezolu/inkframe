// Loads the members, then narrows them to those that match the search and the
// filter, as a person types and chooses, and says how many there are without moving
// the focus. Without this script, the form sends both to the page, as it would to a
// real app's server, and the list is the one the page came with.
//
// The loading is simulated, as a real app's request for the list would be. With
// ?offline in the address the first try fails, to show the error and its retry.
// Inviting someone opens a dialog, whose sending is simulated too.
import { announce } from "./inkframe/announce.js";
import { closePanel, showChoice } from "./inkframe/components/filter-pill/script.js";
import { say } from "./language.js";
import { toast } from "./toast.js";

const form = document.querySelector("#find");
const results = document.querySelector("#results");
const noResults = document.querySelector("#no-results");
const loading = document.querySelector("#loading");
const failed = document.querySelector("#failed");
const panel = document.querySelector("#status-filter");
const rows = [...results.querySelectorAll("tbody tr")];

/** Fills the form from the address, as the page would come back from a server. */
const asked = new URLSearchParams(location.search);
form.elements.q.value = asked.get("q") ?? "";
for (const radio of form.elements.status)
  radio.checked = radio.value === (asked.get("status") ?? "");
showChoice(panel);

let loaded = false;
let offline = asked.has("offline");

/** The count waits until typing pauses, so that it is said once and not at each letter. */
let telling;

function narrow(tell, pause = 0) {
  if (!loaded) return;
  clearTimeout(telling);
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
    telling = setTimeout(() => announce(message, form), pause);
  }
}

/** Shows the skeleton while the list is on its way, then the list, or why it is not. */
async function load() {
  loaded = false;
  for (const each of [results, noResults, failed]) each.hidden = true;
  loading.hidden = false;
  await new Promise((done) => setTimeout(done, 600));
  loading.hidden = true;
  if (offline) {
    offline = false;
    failed.hidden = false;
    return false;
  }
  loaded = true;
  narrow(false);
  return true;
}

form.addEventListener("input", (event) => narrow(true, event.target.type === "search" ? 500 : 0));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  closePanel(panel);
  narrow(true);
});

document.querySelector("#retry").addEventListener("click", async () => {
  // The button goes with the error, so the focus waits in the search.
  form.elements.q.focus();
  if (await load()) narrow(true);
});

// Clearing is a link to the page without a search, which a script need not follow.
document.querySelector("#clear").addEventListener("click", (event) => {
  event.preventDefault();
  const address = new URL(location.href);
  for (const name of ["q", "status"]) address.searchParams.delete(name);
  history.replaceState(null, "", address);
  form.elements.q.value = "";
  form.elements.status[0].checked = true;
  showChoice(panel);
  narrow(true);
  form.elements.q.focus();
});

// An invitation goes nowhere in this example. A real app sends it to its server.
const invite = document.querySelector("#invite");
invite.addEventListener("close", () => {
  const email = invite.querySelector("input");
  if (invite.returnValue === "send") toast("Invitation sent", email.value);
  email.form.reset();
});

void load();
