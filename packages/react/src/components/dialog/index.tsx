import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { classNames } from "../../class-names.ts";
import { openModal, requireChoice as refuseEscape } from "../../generated/overlay.ts";
import { XIcon } from "../../generated/icons/index.ts";
import { Heading } from "../heading/index.tsx";
import { IconButton } from "../icon-button/index.tsx";

export interface DialogProps extends Omit<
  ComponentProps<"dialog">,
  "open" | "title" | "onClose" | "onCancel"
> {
  /** Whether it is open, as the app keeps it. */
  open: boolean;
  /**
   * It has opened or closed. On closing, `returnValue` is the value of the button
   * of its form that closed it, and empty after Escape or the close button.
   */
  onOpenChange: (open: boolean, returnValue: string) => void;
  /** Its heading, which is also its name. */
  title: ReactNode;
  /** The name of the close button, in the page's language. Without it there is none. */
  closeLabel?: string;
  /** At the middle, as a drawer at the start or the end of the line, or as a bottom sheet. */
  placement?: "center" | "start" | "end" | "bottom";
  /** Escape does nothing: the person has to choose one of the actions, as before a deletion. */
  requireChoice?: boolean;
  /** Its buttons, under what it says. One of type="submit" closes it, with its value. */
  actions?: ReactNode;
}

/**
 * A dialog over the page, which cannot be used until it closes. The focus moves into it,
 * stays there, and goes back to what had it once it closes.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  closeLabel,
  placement,
  requireChoice = false,
  actions,
  children,
  className,
  ...props
}: DialogProps): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Before the browser draws, and still in the click that opened it: Safari otherwise
  // shows the focus ring that a pointer does not bring.
  useLayoutEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) {
      element.returnValue = "";
      openModal(element);
    } else if (!open && element.open) element.close();
  }, [open]);

  useEffect(() => (requireChoice ? refuseEscape(dialog.current!) : undefined), [requireChoice]);

  return (
    <dialog
      aria-labelledby={titleId}
      {...props}
      ref={dialog}
      onClose={(event) => onOpenChange(false, event.currentTarget.returnValue)}
      data-placement={placement === "center" ? undefined : placement}
      className={classNames("ink-dialog", className)}
    >
      <form method="dialog" className="ink-dialog-form">
        <div className="ink-dialog-header">
          <Heading level={2} size="section" id={titleId}>
            {title}
          </Heading>
          {closeLabel && (
            <IconButton type="submit" value="" formNoValidate aria-label={closeLabel}>
              <XIcon />
            </IconButton>
          )}
        </div>
        <div className="ink-dialog-body">{children}</div>
        {actions && <div className="ink-dialog-footer">{actions}</div>}
      </form>
    </dialog>
  );
}
