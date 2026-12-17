import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";
import { NavigationLink, type NavigationLinkProps } from "../../navigation-link.tsx";

export type DockProps = Omit<ComponentProps<"nav">, keyof Named> & Named;

/** The sections of an app at the bottom of a phone, each a DockItem. */
export function Dock({ className, children, ...props }: DockProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-dock", className)}>
      {/* Safari passes by a list without marks, unless it is told that it is one. */}
      <ul role="list">{children}</ul>
    </nav>
  );
}

export type DockItemProps = NavigationLinkProps;

/** One section: an icon and its name. With render, through the app's router. */
export function DockItem(props: DockItemProps): ReactElement {
  return <NavigationLink {...props} own="ink-dock-item" />;
}
