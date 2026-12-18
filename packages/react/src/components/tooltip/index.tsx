import {
  cloneElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";
import { classNames } from "../../class-names.ts";
import { followToggle, release } from "../../generated/anchor.ts";

export interface TooltipProps extends Omit<
  ComponentProps<"div">,
  "popover" | "id" | "role" | "content"
> {
  /**
   * What it says: more about the control, which is read out after its name. Never
   * what a person must know, which a touch screen does not show.
   */
  content: ReactNode;
  /** The control it explains, which keeps a name of its own. */
  children: ReactElement<ComponentProps<"button">>;
}

/** The timers that hide each tooltip a moment after the pointer leaves. */
const hiding = new Map<string, number>();

/** Hides it at once. Gives back whether it was shown. */
function hideNow(id: string): boolean {
  const tooltip = document.getElementById(id);
  if (!tooltip?.matches(":popover-open")) return false;
  followToggle(tooltip, null, false, { side: "above" }, false);
  tooltip.hidePopover();
  return true;
}

/** A short explanation over a control, while the pointer is on it or the keyboard is. */
export function Tooltip({ content, children, className, ...props }: TooltipProps): ReactElement {
  const id = useId();
  const [shown, setShown] = useState(false);
  const element = () => document.getElementById(id)!;

  const show = (control: Element) => {
    clearTimeout(hiding.get(id));
    if (element().matches(":popover-open")) return;
    element().showPopover();
    // A tooltip only describes its control, which may say whether it opens something else.
    followToggle(element(), control, true, { side: "above", align: "center" }, false);
    setShown(true);
  };
  const hide = (at = 100) => {
    clearTimeout(hiding.get(id));
    const go = () => {
      if (hideNow(id)) setShown(false);
    };
    if (at === 0) go();
    else hiding.set(id, window.setTimeout(go, at));
  };

  useEffect(() => {
    if (!shown) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      clearTimeout(hiding.get(id));
      if (hideNow(id)) setShown(false);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [shown, id]);

  useEffect(() => {
    // Taken out of the page while it is shown, it hears nothing of closing.
    const tooltip = document.getElementById(id);
    return () => {
      clearTimeout(hiding.get(id));
      if (tooltip) release(tooltip);
    };
  }, [id]);

  const control = children.props;
  return (
    <>
      {cloneElement(children, {
        "aria-describedby": classNames(control["aria-describedby"], id),
        onPointerEnter: (event) => {
          control.onPointerEnter?.(event);
          show(event.currentTarget);
        },
        onPointerLeave: (event) => {
          control.onPointerLeave?.(event);
          const to = event.relatedTarget;
          if (!(to instanceof Node && element().contains(to))) hide();
        },
        onFocus: (event) => {
          control.onFocus?.(event);
          if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget);
        },
        onBlur: (event) => {
          control.onBlur?.(event);
          hide(0);
        },
      })}
      <div
        {...props}
        id={id}
        role="tooltip"
        popover="manual"
        onPointerEnter={() => clearTimeout(hiding.get(id))}
        onPointerLeave={() => hide()}
        className={classNames("ink-tooltip", className)}
      >
        {content}
      </div>
    </>
  );
}
