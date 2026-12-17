// Asks for a way back in, and says what happens next in the same page.
import { setLoading } from "./inkframe/components/button/script.js";
import { retitle } from "./language.js";

const ask = document.querySelector("#ask");
const sent = document.querySelector("#sent");
const form = ask.querySelector("form");
const { email } = form.elements;

function show(step, other) {
  other.hidden = true;
  step.hidden = false;
  retitle(step.querySelector("h1"));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setLoading(event.submitter, true);
  await new Promise((answered) => setTimeout(answered, 600));
  setLoading(event.submitter, false);

  sent.querySelector("bdi").textContent = email.value;
  show(sent, ask);
  // A screen reader goes on from here, where the button it was on has gone.
  sent.querySelector("h1").focus();
});

sent.querySelector("button").addEventListener("click", () => {
  show(ask, sent);
  email.select();
});
