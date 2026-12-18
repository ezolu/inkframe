import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { classNames } from "./class-names.ts";
import { type Status, StatusIcon, urgent } from "./status.tsx";

export interface MessageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** What happened. It sets the colour, the icon and how soon a screen reader says it. */
  status: Status;
  /** What happened, in a few words. */
  title: ReactNode;
  /** More about it, and what to do. */
  children?: ReactNode;
  /** A link or button that puts it right, such as Update card. */
  action?: ReactNode;
}

/** An alert or a banner: the two differ in where they go, and so in their class. */
export function message(
  kind: "alert" | "banner",
  { status, title, children, action, className, ...props }: MessageProps,
): ReactElement {
  return (
    <div
      role={urgent(status) ? "alert" : "status"}
      {...props}
      data-status={status}
      className={classNames(`ink-${kind}`, className)}
    >
      <StatusIcon status={status} />
      <div className={`ink-${kind}-body`}>
        <p className={`ink-${kind}-title`}>{title}</p>
        {children != null && <div className={`ink-${kind}-text`}>{children}</div>}
        {action != null && <div className={`ink-${kind}-action`}>{action}</div>}
      </div>
    </div>
  );
}
