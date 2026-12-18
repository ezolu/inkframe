import { type RefObject, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { followToggle, type Placing, release } from "./generated/anchor.ts";

/**
 * A native popover opened by the button whose popoverTarget is `id`, and whose ref
 * is `triggerRef`: kept beside it, with the focus given back to it, as the HTML
 * scripts do. `opened` runs once it is open.
 */
export function usePopover<Popover extends HTMLElement = HTMLDivElement>(
  placing: Placing,
  onOpenChange?: (open: boolean) => void,
  opened?: (popover: Popover) => void,
): {
  ref: RefObject<Popover | null>;
  triggerRef: RefObject<HTMLElement | null>;
  id: string;
  open: boolean;
} {
  const ref = useRef<Popover>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const latest = useRef({ placing, onOpenChange, opened });
  useLayoutEffect(() => {
    latest.current = { placing, onOpenChange, opened };
  });

  useEffect(() => {
    const popover = ref.current!;
    const toggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === "open";
      followToggle(popover, triggerRef.current, isOpen, latest.current.placing);
      if (isOpen) requestAnimationFrame(() => latest.current.opened?.(popover));
      setOpen(isOpen);
      latest.current.onOpenChange?.(isOpen);
    };
    popover.addEventListener("beforetoggle", toggle);
    return () => {
      popover.removeEventListener("beforetoggle", toggle);
      // Taken out of the page while it is open, it hears nothing of closing.
      release(popover);
    };
  }, []);

  return { ref, triggerRef, id, open };
}
