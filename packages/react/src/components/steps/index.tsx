import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import { CheckIcon } from "../../generated/icons/index.ts";
import type { Named } from "../../named.ts";
import { Badge } from "../badge/index.tsx";

export interface Step {
  id: string;
  title: string;
  /** Position and state together, in the page's language. */
  description: string;
  done?: boolean;
  status?: string;
  body?: ReactNode;
}

export type StepsProps = Omit<ComponentProps<"ol">, keyof Named | "children"> &
  Named & {
    layout?: "guide" | "track";
    items: readonly Step[];
    current?: { id: string; label: string };
  };

export function Steps({
  items,
  current,
  layout = "guide",
  className,
  ...props
}: StepsProps): ReactElement {
  const track = layout === "track";
  const currentIndex = items.findIndex((item) => item.id === current?.id);
  return (
    <ol
      {...props}
      role="list"
      data-layout={track ? "track" : undefined}
      className={classNames("ink-steps", className)}
    >
      {items.map((item, index) => {
        const status = index === currentIndex && !track ? current?.label : item.status;
        const title = (
          <div className="ink-steps-title">
            <span className="ink-steps-description">{item.description}</span> {item.title}
            {status && <Badge aria-hidden="true">{status}</Badge>}
          </div>
        );
        return (
          <li
            key={item.id}
            data-done={item.done || undefined}
            aria-current={index === currentIndex ? "step" : undefined}
          >
            <span className="ink-steps-marker" aria-hidden="true">
              {item.done ? <CheckIcon size="compact" /> : index + 1}
            </span>
            {track ? (
              title
            ) : (
              <div>
                {title}
                {item.body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
