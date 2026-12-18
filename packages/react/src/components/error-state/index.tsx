import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import { CircleXIcon } from "../../generated/icons/index.ts";

export interface ErrorStateProps extends Omit<ComponentProps<"div">, "title" | "role"> {
  title: ReactNode;
  /** Most often Try again. The product supplies it, and what it does. */
  action?: ReactNode;
  level?: 2 | 3 | 4;
}

/** Where a list would be, when it could not be loaded, with a way to try again. */
export function ErrorState({
  title,
  action,
  level = 2,
  className,
  children,
  ...props
}: ErrorStateProps): ReactElement {
  const Heading = `h${level}` as const;
  return (
    <div {...props} role="alert" className={classNames("ink-error-state", className)}>
      <CircleXIcon />
      <Heading className="ink-heading" data-size="section">
        {title}
      </Heading>
      {children !== undefined && <p className="ink-text">{children}</p>}
      {action !== undefined && <div className="ink-error-state-actions">{action}</div>}
    </div>
  );
}
