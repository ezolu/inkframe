// Brings about a record's state inside a preview's frame, by the record's own
// steps, as the browser checks do with a real pointer and keyboard. A page
// cannot move the pointer or press a key itself, so it does here what the
// browser would: it sends the same events, and makes the styles of :hover,
// :active and :focus-visible hold for the parts that the steps point at.
import { computeAccessibleName, getRole } from "dom-accessibility-api";
import type { Part, Step } from "../../../examples/component-record.ts";

const pseudo = ["hover", "active", "focus-visible"] as const;
type Pseudo = (typeof pseudo)[number];
const attribute = "data-catalogue-state";

export async function act(
  steps: readonly Step[],
  localize: (name: string) => string,
): Promise<void> {
  if (steps.length === 0) return;
  const find = ({ role, name }: Part) => findPart({ role, name: localize(name) });
  forceable(document);
  for (const step of steps) {
    if ("press" in step) press(step.press);
    else if ("hover" in step) hover(find(step.hover));
    else if ("hold" in step) hold(find(step.hold));
    else if ("focus" in step) focus(find(step.focus));
    else if ("click" in step) click(find(step.click));
    else fill(find(step.fill), step.with);
    // What a step opens or moves comes a frame or two later. A timer, since Safari
    // draws no frames in a frame that is out of sight.
    await moment();
  }
}

export const moment = () => new Promise((done) => setTimeout(done, 50));

/** The part a screen reader would name so: shown, with that role and that name. */
function findPart({ role, name }: Part): HTMLElement {
  for (const element of document.body.querySelectorAll<HTMLElement>("*")) {
    if (
      role === "button" &&
      element.matches("details > summary") &&
      element.innerText.trim() === name
    )
      return element;
    if (getRole(element) === role && computeAccessibleName(element) === name) return element;
  }
  throw new Error(`There is no ${role} named ${name} to bring this state about`);
}

/** Each rule for :hover, :active or :focus-visible also holds for a part marked with it. */
function forceable(page: Document): void {
  const marked = (selector: string) =>
    selector.replace(/:(hover|active|focus-visible)(?![\w-])/g, `[${attribute}~="$1"]`);
  const visit = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (
        rule instanceof CSSStyleRule &&
        /:(?:hover|active|focus-visible)(?![\w-])/.test(rule.selectorText)
      ) {
        rule.selectorText = `${rule.selectorText}, ${marked(rule.selectorText)}`;
      }
      if ("cssRules" in rule) visit(rule.cssRules as CSSRuleList);
    }
  };
  for (const sheet of page.styleSheets) visit(sheet.cssRules);
}

function mark(element: Element, which: Pseudo, alsoAbove = false): void {
  for (let at: Element | null = element; at; at = alsoAbove ? at.parentElement : null) {
    const has = new Set(at.getAttribute(attribute)?.split(" ").filter(Boolean));
    has.add(which);
    at.setAttribute(attribute, [...has].join(" "));
  }
}

function unmark(which: Pseudo): void {
  for (const element of document.querySelectorAll(`[${attribute}~="${which}"]`)) {
    const rest = element
      .getAttribute(attribute)!
      .split(" ")
      .filter((each) => each !== which);
    if (rest.length > 0) element.setAttribute(attribute, rest.join(" "));
    else element.removeAttribute(attribute);
  }
}

const mouse = { bubbles: true, cancelable: true, composed: true, button: 0 };
const pointer = { ...mouse, pointerId: 1, pointerType: "mouse", isPrimary: true };

function hover(element: HTMLElement): void {
  unmark("hover");
  mark(element, "hover", true);
  element.dispatchEvent(new PointerEvent("pointerover", pointer));
  // Enter descendants at the centre too. A preview frame may still be shorter
  // than the example, so elementFromPoint can miss a part below the fold.
  const { x, y, width, height } = element.getBoundingClientRect();
  const clientX = x + width / 2;
  const clientY = y + height / 2;
  for (const part of [element, ...element.querySelectorAll("*")]) {
    const rect = part.getBoundingClientRect();
    if (
      clientX >= rect.left &&
      clientX < rect.right &&
      clientY >= rect.top &&
      clientY < rect.bottom
    )
      part.dispatchEvent(
        new PointerEvent("pointerenter", { ...pointer, clientX, clientY, bubbles: false }),
      );
  }
  element.dispatchEvent(new MouseEvent("mouseover", mouse));
  element.dispatchEvent(new MouseEvent("mouseenter", { ...mouse, bubbles: false }));
  element.dispatchEvent(new PointerEvent("pointermove", pointer));
  element.dispatchEvent(new MouseEvent("mousemove", mouse));
}

/** Pressed and not let go. */
function hold(element: HTMLElement): void {
  hover(element);
  mark(element, "active", true);
  element.dispatchEvent(new PointerEvent("pointerdown", { ...pointer, buttons: 1 }));
  element.dispatchEvent(new MouseEvent("mousedown", { ...mouse, buttons: 1 }));
}

function focus(element: HTMLElement): void {
  unmark("focus-visible");
  element.focus({ focusVisible: true } as FocusOptions);
  mark(element, "focus-visible");
}

function click(element: HTMLElement): void {
  hover(element);
  unmark("focus-visible");
  element.dispatchEvent(new PointerEvent("pointerdown", { ...pointer, buttons: 1 }));
  element.dispatchEvent(new MouseEvent("mousedown", { ...mouse, buttons: 1 }));
  element.focus();
  element.dispatchEvent(new PointerEvent("pointerup", pointer));
  element.dispatchEvent(new MouseEvent("mouseup", mouse));
  element.click();
}

function fill(element: HTMLElement, text: string): void {
  focus(element);
  const field = element as HTMLInputElement | HTMLTextAreaElement;
  // React keeps its own copy of a value, which only the prototype's setter goes past.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")!.set!.call(field, text);
  field.dispatchEvent(
    new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }),
  );
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

function press(keys: string): void {
  const key = keys.split("+").at(-1)!;
  const shift = keys.includes("Shift+");
  const at = (document.activeElement as HTMLElement | null) ?? document.body;
  const options = {
    key,
    code: key,
    shiftKey: shift,
    bubbles: true,
    cancelable: true,
    composed: true,
  };
  const wanted = at.dispatchEvent(new KeyboardEvent("keydown", options));
  if (wanted) byDefault(at, key, shift);
  (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keyup", options));
}

/** What the browser does with a key that the page has left to it. */
function byDefault(at: HTMLElement, key: string, shift: boolean): void {
  if (key === "Tab") {
    const stops = tabStops();
    const now = stops.indexOf(at);
    const next = shift ? (now < 0 ? stops.length - 1 : now - 1) : now + 1;
    if (stops[next]) focus(stops[next]);
    else (document.activeElement as HTMLElement | null)?.blur();
    return;
  }
  const kind = at instanceof HTMLInputElement ? at.type : "";
  if (key === " " || key === "Space") {
    if (
      at instanceof HTMLButtonElement ||
      ["checkbox", "radio"].includes(kind) ||
      at.role === "switch"
    )
      at.click();
  } else if (key === "Enter") {
    if (at instanceof HTMLButtonElement || at instanceof HTMLAnchorElement) at.click();
    else if (at instanceof HTMLInputElement) at.form?.requestSubmit();
  }
}

/** What Tab goes to, in order. */
function tabStops(): HTMLElement[] {
  const focusable =
    "a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable='true']";
  const stops = [...document.body.querySelectorAll<HTMLElement>(focusable)].filter(
    (element) =>
      element.tabIndex >= 0 &&
      !(element as HTMLButtonElement).disabled &&
      !element.closest("[inert]") &&
      element.checkVisibility({ visibilityProperty: true }) &&
      // Of a group of radios, the one that is checked, or the first.
      !(
        element instanceof HTMLInputElement &&
        element.type === "radio" &&
        !element.checked &&
        [...document.getElementsByName(element.name)].some(
          (other) =>
            other !== element &&
            ((other as HTMLInputElement).checked ||
              other.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING),
        )
      ),
  );
  // Those with a tabindex above 0 come first, in its order.
  const order = ({ tabIndex }: HTMLElement) => (tabIndex > 0 ? tabIndex : Number.MAX_SAFE_INTEGER);
  return stops.toSorted((a, b) => order(a) - order(b));
}
