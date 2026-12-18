import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import { InboxIcon, SearchXIcon } from "../../generated/icons/index.ts";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  /** Nothing is there yet, or nothing matches the search and the filters. */
  kind?: "empty" | "no-results";
  title: ReactNode;
  /** What the person can do next. The product supplies it. */
  action?: ReactNode;
  /** Its heading's level, 2 if left out. */
  level?: 2 | 3 | 4;
}

/** Where a list would be, when it has nothing in it, and what to do about that. */
export function EmptyState({
  kind = "empty",
  title,
  action,
  level = 2,
  className,
  children,
  ...props
}: EmptyStateProps): ReactElement {
  const Icon = kind === "no-results" ? SearchXIcon : InboxIcon;
  const Heading = `h${level}` as const;
  return (
    <div {...props} className={classNames("ink-empty-state", className)} data-kind={kind}>
      <Icon />
      <Heading className="ink-heading" data-size="section">
        {title}
      </Heading>
      {children !== undefined && <p className="ink-text">{children}</p>}
      {action !== undefined && <div className="ink-empty-state-actions">{action}</div>}
    </div>
  );
}
