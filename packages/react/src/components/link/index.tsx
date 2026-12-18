import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface LinkProps extends useRender.ComponentProps<"a"> {
  /** On a line of its own, and not in a sentence. */
  standalone?: boolean;
}

/** Goes to another page or place. With render, through the app's router. */
export function Link({
  standalone = false,
  render,
  ref,
  className,
  ...props
}: LinkProps): ReactElement {
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      ...props,
      "data-standalone": standalone ? "" : undefined,
      className: classNames("ink-link", className),
    },
  });
}
