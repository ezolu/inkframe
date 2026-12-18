import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

export type ListProps = useRender.ComponentProps<"ul"> & {
  /** Rows of 56px, or of 44px in "compact". */
  density?: "default" | "compact";
};

/** Records one under another. Each is a ListItem. */
export function List({
  density = "default",
  render,
  className,
  ...props
}: ListProps): ReactElement {
  return useRender({
    defaultTagName: "ul",
    render,
    props: {
      // Safari forgets a list's role once its markers are gone.
      role: "list",
      ...props,
      className: classNames("ink-list", className),
      ...(density !== "default" && { "data-density": density }),
    },
  });
}

export type ListItemProps = Omit<ComponentProps<"li">, "title" | "children"> & {
  /** Before it, such as an avatar. */
  start?: ReactNode;
  /** What the record is. */
  title: ReactNode;
  description?: ReactNode;
  /** After it, such as a badge, a date or an action. */
  end?: ReactNode;
};

/** One record of a List. */
export function ListItem({
  start,
  title,
  description,
  end,
  className,
  ...props
}: ListItemProps): ReactElement {
  return (
    <li {...props} className={classNames("ink-list-item", className)}>
      {start}
      <div className="ink-list-item-body">
        <p className="ink-list-item-title">{title}</p>
        {description !== undefined && <p className="ink-list-item-description">{description}</p>}
      </div>
      {end !== undefined && <div className="ink-list-item-end">{end}</div>}
    </li>
  );
}
