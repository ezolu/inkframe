import { Button as BaseButton } from "@base-ui/react/button";
import { announce } from "@ezolu/inkframe/announce";
import { type ReactElement, useCallback, useEffect, useRef } from "react";
import { classNames } from "../../class-names.ts";
import type { ControlSize } from "../../control-size.ts";

export interface ButtonProps extends Omit<BaseButton.Props, "className"> {
  className?: string;
  /** The main action, one beside it, or one that deletes. */
  variant?: "primary" | "quiet" | "destructive";
  /** Its height. */
  size?: ControlSize;
  /** What it started is still going on. It stays where the keyboard is, and does nothing. */
  loading?: boolean;
  /** What is going on, in the page's language. It is read out, and not seen. */
  loadingLabel?: string;
}

/** Does something on the page, such as saving a form. */
export function Button({
  variant,
  size,
  loading = false,
  loadingLabel = "Loading",
  disabled = false,
  className,
  ref,
  ...props
}: ButtonProps): ReactElement {
  const button = useRef<HTMLButtonElement>(null);
  const keep = useCallback(
    (element: HTMLButtonElement | null) => {
      button.current = element;
      if (typeof ref === "function") return ref(element);
      if (ref) ref.current = element;
    },
    [ref],
  );
  // A page that opens with it going on is read out as it is.
  const said = useRef(loading);
  useEffect(() => {
    if (loading && !said.current) announce(loadingLabel, button.current!);
    said.current = loading;
  }, [loading, loadingLabel]);

  return (
    <BaseButton
      {...props}
      ref={keep}
      disabled={disabled || loading}
      // Without it, the focus would be taken away from whoever just pressed it.
      focusableWhenDisabled={loading && !disabled}
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "" : undefined}
      {...(loading && { "aria-description": loadingLabel })}
      className={classNames("ink-button", className)}
    />
  );
}
