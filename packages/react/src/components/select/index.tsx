import { Field } from "@base-ui/react/field";
import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { ControlSize } from "../../control-size.ts";

export interface SelectProps extends Omit<ComponentProps<"select">, "size" | "multiple"> {
  size?: ControlSize;
}

/** One choice of a list, in the browser's own select. Put it in a Field, which names it. */
export function Select({ size, className, children, ...props }: SelectProps): ReactElement {
  return (
    <Field.Control
      // Base UI's types know an input alone. It passes on whatever it is given.
      {...(props as Field.Control.Props)}
      data-size={size}
      className={classNames("ink-select", className)}
      render={<select>{children}</select>}
    />
  );
}
