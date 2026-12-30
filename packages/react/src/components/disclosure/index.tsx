import { useState, type ComponentProps, type ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { ChevronRightIcon } from "../../generated/icons/index.ts";

export interface DisclosureProps extends Omit<ComponentProps<"details">, "open" | "name"> {
  label: string;
  defaultOpen?: boolean;
  card?: boolean;
}

/** Native details owns subsequent changes, including edits in a closed section. */
export function Disclosure({
  label,
  defaultOpen = false,
  card,
  className,
  children,
  ...props
}: DisclosureProps): ReactElement {
  const [initial] = useState(defaultOpen);
  return (
    <details
      {...props}
      open={initial}
      className={classNames("ink-disclosure", card ? "ink-card" : undefined, className)}
    >
      <summary>
        <ChevronRightIcon size="comfortable" />
        {label}
      </summary>
      <div>{children}</div>
    </details>
  );
}
