import { useRender } from "@base-ui/react/use-render";
import type { ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import type { Gap } from "../../gap.ts";

export interface SplitPanelProps extends Omit<useRender.ComponentProps<"div">, "children"> {
  /** The two panes, in the order they are read. */
  children: [ReactNode, ReactNode];
  /** The pane that is twice as wide as the other. Left out, they are as wide as each other. */
  wider?: "start" | "end";
  /** Below 816px show just this pane. Put data-back on the detail pane's direct link back. */
  listDetail?: "list" | "detail";
  gap?: Gap;
}

/** Two panes that stack by default, or show one at a time in a narrow space. */
export function SplitPanel({
  wider,
  listDetail,
  gap,
  render,
  className,
  ...props
}: SplitPanelProps): ReactElement {
  return useRender({
    render,
    props: {
      "data-wider": wider,
      "data-list-detail": listDetail,
      "data-gap": gap,
      ...props,
      className: classNames("ink-split-panel", className),
    },
  });
}
