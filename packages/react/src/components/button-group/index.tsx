import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

export type ButtonGroupProps = Omit<ComponentProps<"div">, keyof Named | "role"> & Named;

/** Buttons that belong together, joined into one. Its name says what they are for. */
export function ButtonGroup({ className, ...props }: ButtonGroupProps): ReactElement {
  return <div {...props} role="group" className={classNames("ink-button-group", className)} />;
}
