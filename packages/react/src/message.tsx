import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { classNames } from "./class-names.ts";
import { roleOf } from "@ezolu/inkframe/status";
import { type Status, StatusIcon } from "./status.tsx";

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

/** The classes of a message's parts, which differ between an alert and a banner. */
export interface MessageClasses {
  root: string;
  body: string;
  title: string;
  text: string;
  action: string;
}

export const alertClasses: MessageClasses = {
  root: "ink-alert",
  body: "ink-alert-body",
  title: "ink-alert-title",
  text: "ink-alert-text",
  action: "ink-alert-action",
};

export const bannerClasses: MessageClasses = {
  root: "ink-banner",
  body: "ink-banner-body",
  title: "ink-banner-title",
  text: "ink-banner-text",
  action: "ink-banner-action",
};

/** An alert or a banner: the two differ in where they go, and so in their classes. */
export function message(
  classes: MessageClasses,
  { status, title, children, action, className, ...props }: MessageProps,
): ReactElement {
  return (
    <div
      role={roleOf(status)}
      {...props}
      data-status={status}
      className={classNames(classes.root, className)}
    >
      <StatusIcon status={status} />
      <div className={classes.body}>
        <p className={classes.title}>{title}</p>
        {children != null && <div className={classes.text}>{children}</div>}
        {action != null && <div className={classes.action}>{action}</div>}
      </div>
    </div>
  );
}
