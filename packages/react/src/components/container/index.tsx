import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface ContainerProps extends useRender.ComponentProps<"div"> {
  /** The most it can be: 480px, 768px or 1152px. */
  size?: "narrow" | "default" | "wide";
}

/** Keeps what a page holds to a width that is easy to read, at the middle of its place. */
export function Container({ size, render, className, ...props }: ContainerProps): ReactElement {
  return useRender({
    render,
    props: { "data-size": size, ...props, className: classNames("ink-container", className) },
  });
}
