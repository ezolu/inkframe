// A browser makes a click of a press and a release on the same thing. If the page
// moves in between, because the press took the focus out of a field whose error then
// appears, the release is on something else and the click is lost.

let pressing = false;
const waiting = new Set<() => void>();

// A finger's press is here too: a browser gives it as a mouse's once it is a tap.
if (typeof window !== "undefined") {
  window.addEventListener("mousedown", ({ button }) => (pressing ||= button === 0), {
    capture: true,
  });
  // A press that becomes a drag, or opens a menu, has no release.
  for (const type of ["mouseup", "dragend", "contextmenu"]) {
    // The click comes straight after the release, before anything that is put off.
    window.addEventListener(type, () => setTimeout(over), { capture: true });
  }
}

function over(): void {
  pressing = false;
  for (const then of [...waiting]) then();
  waiting.clear();
}

/** Whether a press has begun whose click may still come. */
export function isPressing(): boolean {
  return pressing;
}

/**
 * Does what would move the page: now, or once the press that is going on has had
 * its click. What is returned calls it off.
 */
export function afterPress(then: () => void): () => void {
  if (pressing) waiting.add(then);
  else then();
  return () => waiting.delete(then);
}
