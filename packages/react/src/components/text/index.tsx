import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface TextProps extends useRender.ComponentProps<"p"> {
  /** Keep the words in the accessible name without showing them on screen. */
  visuallyHidden?: boolean;
  size?: "small" | "default" | "large";
  /** "muted" for what matters less than the text around it. */
  tone?: "default" | "muted";
}

/** A paragraph, or with render any other element that holds text. */
export function Text({
  visuallyHidden,
  size,
  tone,
  render,
  ref,
  className,
  ...props
}: TextProps): ReactElement {
  return useRender({
    defaultTagName: "p",
    render,
    ref,
    props: {
      ...props,
      "data-visually-hidden": visuallyHidden ? "" : undefined,
      "data-size": size,
      "data-tone": tone,
      className: classNames("ink-text", className),
    },
  });
}
