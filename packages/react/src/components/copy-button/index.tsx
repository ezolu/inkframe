import { copyValue } from "@ezolu/inkframe/components/copy-button";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { CheckIcon, CopyIcon } from "../../generated/icons/index.ts";
import { IconButton, type IconButtonProps } from "../icon-button/index.tsx";

export type CopyButtonProps = Omit<IconButtonProps, "children" | "value"> & {
  /** What it copies, exactly. */
  value: string;
  /** What a screen reader hears once it has copied, in the page's language. */
  copiedLabel?: string;
  /** What it hears when the browser would not copy, in the page's language. */
  failedLabel?: string;
};

/** Copies a value, such as a command or a key, and says whether it did. */
export function CopyButton({
  value,
  copiedLabel,
  failedLabel,
  className,
  onClick,
  size = "compact",
  ...props
}: CopyButtonProps): ReactElement {
  return (
    <IconButton
      {...(props as IconButtonProps)}
      size={size}
      className={classNames("ink-copy-button", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          void copyValue(event.currentTarget, value, copiedLabel, failedLabel);
        }
      }}
    >
      <CopyIcon className="ink-copy-button-copy" />
      <CheckIcon className="ink-copy-button-done" />
    </IconButton>
  );
}
