import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

/** One of the shared status meanings. Neutral, the default, says none. */
export type BadgeStatus = "neutral" | "success" | "warning" | "error" | "information";

export type BadgeProps = useRender.ComponentProps<"span"> & {
  status?: BadgeStatus;
};

/** A word or two on a record's state. Its text says what its colour does. */
export function Badge({
  status = "neutral",
  render,
  className,
  ...props
}: BadgeProps): ReactElement {
  return useRender({
    defaultTagName: "span",
    render,
    props: {
      ...props,
      className: classNames("ink-badge", className),
      ...(status !== "neutral" && { "data-status": status }),
    },
  });
}
