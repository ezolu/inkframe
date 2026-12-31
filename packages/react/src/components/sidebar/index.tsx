import { useRender } from "@base-ui/react/use-render";
import { type ComponentProps, type ReactElement, type ReactNode, useId } from "react";
import { ChevronsUpDownIcon } from "../../generated/icons/index.ts";
import { Menu, type MenuProps } from "../menu/index.tsx";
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

export type SidebarNavProps = Omit<ComponentProps<"nav">, keyof Named> &
  Named & {
    /** Each SidebarGroup supplies its own named list. */
    grouped?: boolean;
  };

/** The sections of an app, each a SidebarItem. */
export function SidebarNav({
  className,
  children,
  grouped,
  ...props
}: SidebarNavProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-sidebar-nav", className)}>
      {/* Safari passes by a list without marks, unless it is told that it is one. */}
      {grouped ? children : <ul role="list">{children}</ul>}
    </nav>
  );
}

export type SidebarItemProps = NavigationLinkProps;

/** One section: an icon and its name. With render, through the app's router. */
export function SidebarItem(props: SidebarItemProps): ReactElement {
  return <NavigationLink {...props} own="ink-sidebar-item" />;
}

export interface SidebarGroupProps {
  heading: string;
  children: ReactNode;
}

/** A visible heading names its own list, even if another group has the same text. */
export function SidebarGroup({ heading, children }: SidebarGroupProps): ReactElement {
  const id = useId();
  return (
    <>
      <h2 className="ink-sidebar-heading" id={id}>
        {heading}
      </h2>
      <ul role="list" aria-labelledby={id}>
        {children}
      </ul>
    </>
  );
}

export interface SidebarSwitcherProps extends Omit<MenuProps, "trigger"> {
  /** The full name of the open workspace, also shown in its current menu item. */
  current: string;
  icon?: ReactNode;
}

/** A menu on the ink. The app marks its current choice with aria-current. */
export function SidebarSwitcher({ current, icon, ...menu }: SidebarSwitcherProps): ReactElement {
  return (
    <div className="ink-sidebar-switcher">
      <Menu
        {...menu}
        trigger={
          <button type="button" className="ink-sidebar-item" title={current}>
            {icon}
            <span>{current}</span>
            <ChevronsUpDownIcon />
          </button>
        }
      />
    </div>
  );
}
