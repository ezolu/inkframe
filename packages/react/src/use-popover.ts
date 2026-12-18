import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { followToggle, type Placing } from "./generated/anchor.ts";

/**
 * A native popover opened by the button whose popoverTarget is `id`: kept beside it,
 * with the focus given back to it, as the HTML scripts do. `opened` runs once it is open.
 */
export function usePopover(
  placing: Placing,
  onOpenChange?: (open: boolean) => void,
  opened?: (popover: HTMLDivElement) => void,
) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const latest = useRef({ onOpenChange, opened });
  useLayoutEffect(() => {
    latest.current = { onOpenChange, opened };
  });

  useEffect(() => {
    const popover = ref.current!;
    const toggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === "open";
      const trigger = document.querySelector(`[popovertarget="${CSS.escape(popover.id)}"]`);
      followToggle(popover, trigger, isOpen, placing);
      if (isOpen) requestAnimationFrame(() => latest.current.opened?.(popover));
      setOpen(isOpen);
      latest.current.onOpenChange?.(isOpen);
    };
    popover.addEventListener("beforetoggle", toggle);
    return () => popover.removeEventListener("beforetoggle", toggle);
    // The placing is the component's own, and never changes.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, id, open };
}
