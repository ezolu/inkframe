import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface SwitchProps extends Omit<
  BaseSwitch.Root.Props,
  "className" | "render" | "nativeButton" | "children"
> {
  className?: string;
}

/** Turns something on or off, at once. Put it in a Field, which names it. */
export function Switch({ className, ...props }: SwitchProps): ReactElement {
  return <BaseSwitch.Root {...props} className={classNames("ink-switch", className)} />;
}
