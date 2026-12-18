import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";
import { Button, type ButtonProps } from "../button/index.tsx";

export type IconButtonProps = Omit<ButtonProps, keyof Named> & Named;

/** A button that shows an icon alone. Its name says what the icon cannot. */
export function IconButton({
  variant = "quiet",
  className,
  ...props
}: IconButtonProps): ReactElement {
  return (
    <Button {...props} variant={variant} className={classNames("ink-icon-button", className)} />
  );
}
