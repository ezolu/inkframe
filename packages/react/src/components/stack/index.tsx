import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Gap } from "../../gap.ts";

export interface StackProps extends useRender.ComponentProps<"div"> {
  /** A row that is too short goes on under itself. */
  direction?: "column" | "row";
  gap?: Gap;
  /** Across the stack. Left out, its parts are as wide as a column, and at the middle of a row. */
  align?: "start" | "center" | "end" | "stretch";
  /** Where the room that is left over goes. */
  justify?: "start" | "center" | "end" | "between";
}

/** Parts under each other, or in a row, with the same space between them. */
export function Stack({
  direction,
  gap,
  align,
  justify,
  render,
  className,
  ...props
}: StackProps): ReactElement {
  return useRender({
    render,
    props: {
      "data-direction": direction,
      "data-gap": gap,
      "data-align": align,
      "data-justify": justify,
      ...props,
      className: classNames("ink-stack", className),
    },
  });
}
