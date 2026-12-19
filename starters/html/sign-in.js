// Signs in with the one account of this example. No server is asked, and nothing is
// kept: a real app sends the form to its own.
import account from "./app/account.json" with { type: "json" };
import { setLoading } from "./inkframe/components/button/script.js";

const form = document.querySelector("form");
const { email, password } = form.elements;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setLoading(event.submitter, true);
  await new Promise((answered) => setTimeout(answered, 600));
  setLoading(event.submitter, false);

  if (email.value === account.email && password.value === account.password) {
    location.assign("welcome.html");
    return;
  }
  // The words are in data-custom-error.
  password.setCustomValidity("wrong");
  password.reportValidity();
});

password.addEventListener("input", () => password.setCustomValidity(""));
// The address may be what was wrong. The error then goes as if the password had changed.
email.addEventListener("input", () => {
  if (password.validity.customError) password.dispatchEvent(new Event("input", { bubbles: true }));
});
