// Shows what is wrong with a field in the field itself, in the page's own words,
// and takes it away once it is put right. Without this script the browser says
// it in a bubble, and an error that came with the page stays until the next one.
//
// The words are attributes of the control, named after the browser's reasons
// (ValidityState): data-value-missing, data-type-mismatch, data-too-short. A
// reason without words is told in the browser's. One listener serves the whole
// page, so a field that is added later works too.

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** Changed by the person, or sent: what is wrong may be said from now on. */
const tried = new WeakSet<Control>();
let errors = 0;

function fieldOf(control: Control): Element | null {
  return control.closest(".ink-field");
}

function showError(control: Control, message: string): void {
  const field = fieldOf(control)!;
  let error = field.querySelector(".ink-field-error");
  if (!error) {
    error = document.createElement("p");
    error.className = "ink-field-error";
    error.role = "alert";
    error.id = `ink-field-error-${++errors}`;
    field.append(error);
  }
  if (error.textContent !== message) error.textContent = message;
  describe(control, error.id, true);
  control.setAttribute("aria-invalid", "true");
}

function clearError(control: Control): void {
  const error = fieldOf(control)!.querySelector(".ink-field-error");
  if (error) describe(control, error.id, false);
  error?.remove();
  control.removeAttribute("aria-invalid");
}

function describe(control: Control, id: string, add: boolean): void {
  const others = (control.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((other) => other && other !== id);
  const ids = add ? [...others, id] : others;
  if (ids.length > 0) control.setAttribute("aria-describedby", ids.join(" "));
  else control.removeAttribute("aria-describedby");
}

function check(control: Control): void {
  const { validity } = control;
  if (validity.valid) return clearError(control);
  for (const reason in validity) {
    if (validity[reason as keyof ValidityState]) {
      return showError(control, control.dataset[reason] || control.validationMessage);
    }
  }
}

function listen(type: string, then: (control: Control, event: Event) => void): void {
  document.addEventListener(
    type,
    (event) => {
      const control = event.target as Control;
      if (control.matches("input, textarea, select") && fieldOf(control)) then(control, event);
    },
    // An invalid event does not bubble.
    { capture: true },
  );
}

// The browser stops a form that is not valid, and says so of each control in turn.
listen("invalid", (control, event) => {
  event.preventDefault();
  tried.add(control);
  check(control);
  const controls = [...(control.form?.elements ?? [])] as Control[];
  const first = controls.find(({ willValidate, validity }) => willValidate && !validity.valid);
  if (!first || first === control) control.focus();
});

// While a person types, an error can only go. It comes back once they leave.
listen("input", (control) => {
  tried.add(control);
  if (control.getAttribute("aria-invalid") !== "true") return;
  if (control.validity.valueMissing) check(control);
  else clearError(control);
});

listen("focusout", (control) => {
  if (tried.has(control)) check(control);
});
