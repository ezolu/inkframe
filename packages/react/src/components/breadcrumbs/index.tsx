import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";
import { NavigationLink, type NavigationLinkProps } from "../../navigation-link.tsx";

export type BreadcrumbsProps = Omit<ComponentProps<"nav">, keyof Named> & Named;

/** The way from the start of the app to this page. Its name says so, in the page's language. */
export function Breadcrumbs({ className, children, ...props }: BreadcrumbsProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-breadcrumbs", className)}>
      {/* Safari passes by a list without marks, unless it is told that it is one. */}
      <ol role="list">{children}</ol>
    </nav>
  );
}

export type BreadcrumbProps = NavigationLinkProps;

/** One page on the way, where the last one is current. With render, through the app's router. */
export function Breadcrumb(props: BreadcrumbProps): ReactElement {
  return <NavigationLink {...props} own="ink-breadcrumb" />;
}
