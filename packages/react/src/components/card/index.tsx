import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export type CardProps = useRender.ComponentProps<"div">;

/** A surface that holds what belongs together. A Stack in it puts space between its parts. */
export function Card({ render, className, ...props }: CardProps): ReactElement {
  return useRender({
    render,
    props: { ...props, className: classNames("ink-card", className) },
  });
}
