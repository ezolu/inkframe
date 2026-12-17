import { Button as BaseButton } from "@base-ui/react/button";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface ButtonProps extends Omit<BaseButton.Props, "className"> {
  className?: string;
}

/** The main action of a page or a form. */
export function Button({ className, ...props }: ButtonProps): ReactElement {
  return <BaseButton {...props} className={classNames("ink-button", className)} />;
}
