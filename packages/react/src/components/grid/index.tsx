import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Gap } from "../../gap.ts";

export interface GridProps extends useRender.ComponentProps<"div"> {
  /** The least a column can be: 160px, 240px or 320px. */
  size?: "narrow" | "default" | "wide";
  gap?: Gap;
}

/** Lines up parts of one kind in as many columns as its place has room for. */
export function Grid({ size, gap, render, className, ...props }: GridProps): ReactElement {
  return useRender({
    render,
    props: {
      "data-size": size,
      "data-gap": gap,
      ...props,
      className: classNames("ink-grid", className),
    },
  });
}
