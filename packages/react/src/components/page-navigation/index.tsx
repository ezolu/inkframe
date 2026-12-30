import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";
import { NavigationLink, type NavigationLinkProps } from "../../navigation-link.tsx";

export type PageNavigationProps = Omit<ComponentProps<"nav">, keyof Named> & Named;

/** Two to six pages about one thing. Mark one PageNavigationLink as current. */
export function PageNavigation({
  className,
  children,
  ...props
}: PageNavigationProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-page-navigation", className)}>
      <ul role="list">{children}</ul>
    </nav>
  );
}

export type PageNavigationLinkProps = NavigationLinkProps;

/** A page name, optionally preceded by a decorative icon. */
export function PageNavigationLink(props: PageNavigationLinkProps): ReactElement {
  return <NavigationLink {...props} own="ink-page-navigation-link" />;
}
