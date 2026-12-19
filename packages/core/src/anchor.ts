// Keeps an overlay beside the control it belongs to, such as a menu under its
// button or a tooltip over it, and inside what the page shows of itself.

export interface Placing {
  /** Under the trigger, or over it. It goes to the other side where there is no room. */
  side: "below" | "above";
  /** Lined up with the start of the trigger, or at its middle. */
  align?: "start" | "center";
  /** The page reads from right to left, where the start is the right. */
  rtl?: boolean;
}

interface Edges {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface Size {
  width: number;
  height: number;
}

/** Between the trigger and the overlay, and between the overlay and the page's edge. */
const gap = 4;
const margin = 8;

const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(value, Math.max(low, high)));

/** Where the overlay's top-left corner goes, in the coordinates of the viewport. */
export function placeBeside(
  trigger: Edges,
  overlay: Size,
  viewport: Size,
  { side, align = "start", rtl = false }: Placing,
): { x: number; y: number } {
  const below = trigger.bottom + gap;
  const above = trigger.top - gap - overlay.height;
  const fitsBelow = below + overlay.height <= viewport.height - margin;
  const fitsAbove = above >= margin;
  const y =
    side === "below"
      ? fitsBelow || !fitsAbove
        ? below
        : above
      : fitsAbove || !fitsBelow
        ? above
        : below;
  const x =
    align === "center"
      ? (trigger.left + trigger.right - overlay.width) / 2
      : rtl
        ? trigger.right - overlay.width
        : trigger.left;
  return {
    x: clamp(x, margin, viewport.width - margin - overlay.width),
    y: clamp(y, margin, viewport.height - margin - overlay.height),
  };
}

/**
 * Places an overlay of the top layer beside `trigger`, and again whenever the page
 * scrolls or changes size, until the function it gives back is called.
 */
export function anchorTo(overlay: HTMLElement, trigger: Element, placing: Placing): () => void {
  const place = () => {
    const rtl = getComputedStyle(trigger).direction === "rtl";
    const { x, y } = placeBeside(
      trigger.getBoundingClientRect(),
      { width: overlay.offsetWidth, height: overlay.offsetHeight },
      { width: document.documentElement.clientWidth, height: innerHeight },
      { ...placing, rtl },
    );
    overlay.style.setProperty("--ink-anchor-x", `${Math.round(x)}px`);
    overlay.style.setProperty("--ink-anchor-y", `${Math.round(y)}px`);
  };
  place();
  addEventListener("scroll", place, { capture: true, passive: true });
  addEventListener("resize", place);
  return () => {
    removeEventListener("scroll", place, { capture: true });
    removeEventListener("resize", place);
  };
}

const stops = new WeakMap<HTMLElement, () => void>();
/** The frame each overlay waits for before it is placed, so that a later toggle cancels it. */
const frames = new WeakMap<HTMLElement, number>();

/**
 * Stops placing an overlay. Call it when one that may be open leaves the page, since
 * an overlay taken out of the page while it is open says nothing of closing.
 */
export function release(overlay: HTMLElement): void {
  cancelAnimationFrame(frames.get(overlay) ?? 0);
  frames.delete(overlay);
  stops.get(overlay)?.();
  stops.delete(overlay);
  overlay.style.removeProperty("pointer-events");
}

/**
 * What a popover, a menu or a tooltip does as it opens or closes, called from its
 * `beforetoggle` event. Opening, its trigger says it is open, unless `expands` is
 * false, as for a tooltip, which only describes it, and the overlay goes beside it.
 * Closing with the focus in it, the focus goes back to the trigger.
 */
export function followToggle(
  overlay: HTMLElement,
  trigger: Element | null,
  open: boolean,
  placing: Placing,
  expands = true,
): void {
  release(overlay);
  if (expands && trigger?.hasAttribute("aria-expanded")) {
    trigger.setAttribute("aria-expanded", `${open}`);
  }
  if (!trigger) return;
  if (open) {
    // Once it is shown, so that its size is known, and before the browser draws it.
    // A popover's button shows it only after this event, and after its microtasks.
    // Until then it is at the corner of the page, maybe over its own trigger, where it
    // must not take the pointer.
    overlay.style.setProperty("pointer-events", "none");
    frames.set(
      overlay,
      requestAnimationFrame(() => {
        frames.delete(overlay);
        if (overlay.matches(":popover-open"))
          stops.set(overlay, anchorTo(overlay, trigger, placing));
        overlay.style.removeProperty("pointer-events");
      }),
    );
  } else if (overlay.contains(document.activeElement) && trigger instanceof HTMLElement) {
    queueMicrotask(() => trigger.focus());
  }
}

/** The button that opens a popover by its id, as popovertarget names it. */
export function triggerOf(overlay: HTMLElement): HTMLElement | null {
  return overlay.id
    ? document.querySelector<HTMLElement>(`[popovertarget="${CSS.escape(overlay.id)}"]`)
    : null;
}
