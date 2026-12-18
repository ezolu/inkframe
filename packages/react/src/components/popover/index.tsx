import { cloneElement, type ComponentProps, type ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { mergeRefs } from "../../merge-refs.ts";
import { usePopover } from "../../use-popover.ts";

export interface PopoverProps extends Omit<ComponentProps<"div">, "popover" | "id" | "role"> {
  /** The button that opens and closes it. Its name is the popover's name too. */
  trigger: ReactElement<ComponentProps<"button">>;
  /** It has opened or closed: by its button, by Escape or by a click outside. */
  onOpenChange?: (open: boolean) => void;
}

/** More about something, beside the button that opens it, which the page goes on beside. */
export function Popover({
  trigger,
  onOpenChange,
  className,
  ...props
}: PopoverProps): ReactElement {
  const { ref, triggerRef, id, open } = usePopover({ side: "below" }, onOpenChange);
  const triggerId = trigger.props.id ?? `${id}-trigger`;
  return (
    <>
      {cloneElement(trigger, {
        ref: mergeRefs(trigger.props.ref, triggerRef),
        id: triggerId,
        popoverTarget: id,
        "aria-haspopup": "dialog",
        "aria-expanded": open,
      })}
      <div
        role="dialog"
        aria-labelledby={triggerId}
        {...props}
        ref={ref}
        id={id}
        popover="auto"
        className={classNames("ink-popover", className)}
      />
    </>
  );
}
