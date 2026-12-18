// Shows what is wrong with a field in the field itself, in the page's own words,
// and takes it away once it is put right. Without this script the browser says
// it in a bubble, and an error that came with the page stays until the next one.
//
// The words are attributes of the control, named after the browser's reasons
// (ValidityState): data-value-missing, data-type-mismatch, data-too-short. A
// reason without words is told in the browser's. A group of choices has them on its
// fieldset. One listener serves the whole
// page, so a field that is added later works too.
import { afterPress } from "../../press.ts";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** Changed by the person, or sent: what is wrong may be said from now on. */
const tried = new WeakSet<Element>();
let errors = 0;

function fieldOf(control: Control): Element | null {
  return control.closest(".ink-field");
}

/** A fieldset is the field of several choices, which have one label, help and error. */
function groupOf(control: Control): HTMLElement | null {
  return fieldOf(control) instanceof HTMLFieldSetElement
    ? (fieldOf(control) as HTMLFieldSetElement)
    : null;
}

/**
 * What is said not to be valid: the control, or the group of a radio. A group of
 * checkboxes cannot be, by the rules of aria-invalid, so each checkbox is.
 */
function marked(control: Control): Element[] {
  const group = groupOf(control);
  if (!group) return [control];
  return control.type === "radio" ? [group] : [...group.querySelectorAll("input")];
}

function showError(control: Control, message: string): void {
  const field = fieldOf(control)!;
  let error = field.querySelector(".ink-field-error");
  if (!error) {
    error = document.createElement("p");
    error.className = "ink-field-error";
    error.role = "alert";
    field.append(error);
  }
  // One that came with the page may have no id for the control to point at.
  error.id ||= `ink-field-error-${++errors}`;
  if (error.textContent !== message) error.textContent = message;
  describe(groupOf(control) ?? control, error.id, true);
  for (const each of marked(control)) each.setAttribute("aria-invalid", "true");
}

function clearError(control: Control): void {
  const error = fieldOf(control)!.querySelector(".ink-field-error");
  if (error) describe(groupOf(control) ?? control, error.id, false);
  error?.remove();
  for (const each of marked(control)) each.removeAttribute("aria-invalid");
}

function describe(control: Element, id: string, add: boolean): void {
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
      const words = control.dataset[reason] || groupOf(control)?.dataset[reason];
      return showError(control, words || control.validationMessage);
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
  tried.add(groupOf(control) ?? control);
  check(control);
  const controls = [...(control.form?.elements ?? [])] as Control[];
  const first = controls.find(({ willValidate, validity }) => willValidate && !validity.valid);
  if (first && first !== control) return;
  control.focus();
  // As Tab would leave it, so that typing replaces what was wrong.
  if (control instanceof HTMLInputElement) control.select();
});

// While a person types, an error can only go. It comes back once they leave.
listen("input", (control) => {
  tried.add(groupOf(control) ?? control);
  if (marked(control)[0]!.getAttribute("aria-invalid") !== "true") return;
  if (control.validity.valueMissing) check(control);
  else clearError(control);
});

listen("focusout", (control, event) => {
  const group = groupOf(control);
  // From one choice to another is not away.
  if (group?.contains((event as FocusEvent).relatedTarget as Node | null)) return;
  if (tried.has(group ?? control)) afterPress(() => check(control));
});
