import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

export type MessageBubbleProps = ComponentProps<"article"> & {
  sender: string;
  outgoing?: boolean;
  continuation?: boolean;
  avatar?: ReactNode;
  time: string;
  dateTime?: string;
  edited?: string;
  /** Replaces the message, supplementary content and controls when supplied. */
  deleted?: string;
  quote?: ReactNode;
  attachment?: ReactNode;
  actions?: ReactNode;
  delivery?: { state: "sending" | "sent" | "failed" | "read"; label: string };
};

const marks = { sending: "…", sent: "✓", failed: "!", read: "✓✓" };

/** A single message. The application decides where each run starts. */
export function MessageBubble({
  sender,
  outgoing,
  continuation,
  avatar,
  time,
  dateTime,
  edited,
  deleted,
  quote,
  attachment,
  actions,
  delivery,
  children,
  className,
  ...props
}: MessageBubbleProps): ReactElement {
  return (
    <article
      {...props}
      className={classNames("ink-message-bubble", className)}
      aria-label={sender}
      tabIndex={-1}
      data-outgoing={outgoing || undefined}
      data-continuation={continuation || undefined}
    >
      {avatar && !continuation && (
        <div className="ink-message-avatar" aria-hidden="true">
          {avatar}
        </div>
      )}
      <div className="ink-message-piece">
        {!continuation && (
          <strong>
            <bdi>{sender}</bdi>
          </strong>
        )}
        <div className="ink-message-body">
          {deleted !== undefined ? (
            <em>{deleted}</em>
          ) : (
            <>
              {quote}
              {children != null && <div dir="auto">{children}</div>}
              {attachment && <div className="ink-message-attachment">{attachment}</div>}
            </>
          )}
        </div>
        <div className="ink-message-details">
          {deleted === undefined && edited && <span>{edited}</span>}
          <time dir="ltr" dateTime={dateTime}>
            {time}
          </time>
          {deleted === undefined && delivery && (
            <span role="status" data-delivery={delivery.state}>
              <span aria-hidden="true">{marks[delivery.state]}</span>
              <bdi>{delivery.label}</bdi>
            </span>
          )}
        </div>
      </div>
      {deleted === undefined && actions && <div className="ink-message-actions">{actions}</div>}
    </article>
  );
}
