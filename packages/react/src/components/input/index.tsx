import { Input as BaseInput } from "@base-ui/react/input";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { ControlSize } from "../../control-size.ts";

export interface InputProps extends Omit<BaseInput.Props, "className" | "size"> {
  className?: string;
  /** Its height. The width comes from where it is. */
  size?: ControlSize;
}

/** One line of text. Put it in a Field, which names it. */
export function Input({ size, className, ...props }: InputProps): ReactElement {
  return <BaseInput {...props} data-size={size} className={classNames("ink-input", className)} />;
}
