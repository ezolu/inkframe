import { useRender } from "@base-ui/react/use-render";
import type { ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import type { Gap } from "../../gap.ts";

export interface SplitPanelProps extends Omit<useRender.ComponentProps<"div">, "children"> {
  /** The two panes, in the order they are read. */
  children: [ReactNode, ReactNode];
  /** The pane that is twice as wide as the other. Left out, they are as wide as each other. */
  wider?: "start" | "end";
  gap?: Gap;
}

/** Two panes side by side, and one under the other where there is no room for that. */
export function SplitPanel({
  wider,
  gap,
  render,
  className,
  ...props
}: SplitPanelProps): ReactElement {
  return useRender({
    render,
    props: {
      "data-wider": wider,
      "data-gap": gap,
      ...props,
      className: classNames("ink-split-panel", className),
    },
  });
}
