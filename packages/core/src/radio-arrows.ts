// The left and right arrows of radios in a page that reads from right to left: the
// left one goes to the next. Most browsers do so by themselves, and Safari does not.
// Up and down, and a page that reads from left to right, are the browser's own.
const ways: Partial<Record<string, 1 | -1>> = { ArrowLeft: 1, ArrowRight: -1 };

/** Answers a key on a radio where the arrows have to be turned round, and no other. */
export function turnArrows(event: KeyboardEvent): void {
  const { key, target, defaultPrevented, ctrlKey, altKey, metaKey, shiftKey } = event;
  const way = ways[key];
  if (!way || defaultPrevented || ctrlKey || altKey || metaKey || shiftKey) return;
  if (!(target instanceof HTMLInputElement) || target.type !== "radio") return;
  if (getComputedStyle(target).direction !== "rtl") return;

  const group = [
    ...document.querySelectorAll<HTMLInputElement>("input[type=radio]:enabled"),
  ].filter(
    (radio) =>
      radio === target || (target.name && radio.name === target.name && radio.form === target.form),
  );
  const next = group.at((group.indexOf(target) + way) % group.length);
  event.preventDefault();
  if (!next || next === target) return;
  next.focus();
  // Picks it, with the events that an arrow of the browser's own has.
  next.click();
}
