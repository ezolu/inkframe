import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface DividerProps extends ComponentProps<"hr"> {
  /** A vertical one is as tall as the row it is in. */
  orientation?: "horizontal" | "vertical";
}

/** A fine line between two parts that space alone does not tell apart. */
export function Divider({ orientation, className, ...props }: DividerProps): ReactElement {
  return (
    <hr
      {...props}
      aria-orientation={orientation}
      className={classNames("ink-divider", className)}
    />
  );
}
