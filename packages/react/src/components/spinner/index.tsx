import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface SpinnerProps extends Omit<ComponentProps<"span">, "children" | "role"> {
  /** What is loading, which a screen reader says and the screen does not show. */
  label: string;
}

/** Says that something is on its way, when there is nothing yet to draw its shape. */
export function Spinner({ label, className, ...props }: SpinnerProps): ReactElement {
  return (
    <span {...props} role="status" className={classNames("ink-spinner", className)}>
      <span className="ink-spinner-label">{label}</span>
    </span>
  );
}
