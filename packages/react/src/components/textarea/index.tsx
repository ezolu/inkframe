import { Field } from "@base-ui/react/field";
import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { ControlSize } from "../../control-size.ts";

export interface TextareaProps extends ComponentProps<"textarea"> {
  /** The height of its first line. Its rows say how tall it is. */
  size?: ControlSize;
}

/** Text of more than one line. Put it in a Field, which names it. */
export function Textarea({ size, className, ...props }: TextareaProps): ReactElement {
  return (
    <Field.Control
      // Base UI's types know an input alone. It passes on whatever it is given.
      {...(props as Field.Control.Props)}
      data-size={size}
      className={classNames("ink-textarea", className)}
      render={<textarea />}
    />
  );
}
