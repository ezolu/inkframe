/** Brings a panel's own tab forward, at once, so that what is in it can take the focus. */
const shows = new WeakMap<Element, () => void>();

/** Says what brings a panel forward, or that nothing does any more. */
export function canBringForward(panel: Element, show: () => void): () => void {
  shows.set(panel, show);
  return () => shows.delete(panel);
}

/** Shows every panel that something is in, the outer ones too. */
export function bringForward(inside: Element | null | undefined): void {
  for (let up = inside ?? null; up; up = up.parentElement) shows.get(up)?.();
}
