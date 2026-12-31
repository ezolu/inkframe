// An example only. Changing plans lasts until the page is reloaded.
const plans = document.querySelector(".plans");
const mark = plans.querySelector(".plan-current");
const amount = document.querySelector("#next-payment");

for (const button of plans.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    const card = button.closest("li");
    plans.querySelector('[aria-current="true"]').removeAttribute("aria-current");
    card.setAttribute("aria-current", "true");
    card.append(mark);
    amount.textContent = card.querySelector("strong").textContent;
    card.focus({ preventScroll: true });
  });
}
