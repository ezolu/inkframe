import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export type ChipProps = useRender.ComponentProps<"span">;

/** A label that a record carries, such as a topic. Several go in a ChipList. */
export function Chip({ render, className, ...props }: ChipProps): ReactElement {
  return useRender({
    defaultTagName: "span",
    render,
    props: { ...props, className: classNames("ink-chip", className) },
  });
}

export type ChipListProps = useRender.ComponentProps<"ul"> & {
  /** A wrapping row, or a column of links for an index. */
  direction?: "row" | "column";
};

/** A list of chips. Put each in an <li>. */
export function ChipList({ direction, render, className, ...props }: ChipListProps): ReactElement {
  return useRender({
    defaultTagName: "ul",
    render,
    props: {
      role: "list",
      ...props,
      "data-direction": direction,
      className: classNames("ink-chip-list", className),
    },
  });
}
