import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";
import { NavigationLink, type NavigationLinkProps } from "../../navigation-link.tsx";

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
      {/* Safari passes by a list without marks, unless it is told that it is one. */}
      <ul role="list">{children}</ul>
    </nav>
  );
}

export type SidebarItemProps = NavigationLinkProps;

/** One section: an icon and its name. With render, through the app's router. */
export function SidebarItem(props: SidebarItemProps): ReactElement {
  return <NavigationLink {...props} own="ink-sidebar-item" />;
}
