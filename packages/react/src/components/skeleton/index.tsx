import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface SkeletonProps extends Omit<ComponentProps<"span">, "children"> {
  /** A line of text, a round picture, or a block such as a card. */
  shape?: "text" | "circle" | "block";
}

/**
 * Where something will be once it has loaded. Nothing reads it out: say that the part
 * is loading on what holds it, with aria-busy, or with a spinner.
 */
export function Skeleton({ shape = "text", className, ...props }: SkeletonProps): ReactElement {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={classNames("ink-skeleton", className)}
      data-shape={shape}
    />
  );
}
