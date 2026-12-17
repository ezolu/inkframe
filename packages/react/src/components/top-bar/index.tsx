import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export type TopBarProps = useRender.ComponentProps<"header">;

/** A bar of ink across the top. Its first part is at the start, and the others at the end. */
export function TopBar({ render, className, ...props }: TopBarProps): ReactElement {
  return useRender({
    defaultTagName: "header",
    render,
    props: { ...props, className: classNames("ink-top-bar", className) },
  });
}
