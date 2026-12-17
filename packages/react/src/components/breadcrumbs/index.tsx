import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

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

export interface BreadcrumbProps extends useRender.ComponentProps<"a"> {
  /** It is the page that is open, which is the last one. */
  current?: boolean;
}

/** One page on the way. With render, through the app's router. */
export function Breadcrumb({
  current = false,
  render,
  ref,
  className,
  ...props
}: BreadcrumbProps): ReactElement {
  const link = useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: classNames("ink-breadcrumb", className),
    },
  });
  return <li>{link}</li>;
}
