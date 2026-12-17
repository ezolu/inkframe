import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

export type SidebarProps = useRender.ComponentProps<"header">;

/** A column of ink for a wide screen: the app's name, its sections and what goes below them. */
export function Sidebar({ render, className, ...props }: SidebarProps): ReactElement {
  return useRender({
    defaultTagName: "header",
    render,
    props: { ...props, className: classNames("ink-sidebar", className) },
  });
}

export type SidebarNavProps = Omit<ComponentProps<"nav">, keyof Named> & Named;

/** The sections of an app, each a SidebarItem. */
export function SidebarNav({ className, children, ...props }: SidebarNavProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-sidebar-nav", className)}>
      <ul>{children}</ul>
    </nav>
  );
}

export interface SidebarItemProps extends useRender.ComponentProps<"a"> {
  /** The page that is open is in this section. */
  current?: boolean;
}

/** One section: an icon and its name. With render, through the app's router. */
export function SidebarItem({
  current = false,
  render,
  ref,
  className,
  ...props
}: SidebarItemProps): ReactElement {
  const item = useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: classNames("ink-sidebar-item", className),
    },
  });
  return <li>{item}</li>;
}
