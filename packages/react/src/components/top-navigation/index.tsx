import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

export type TopNavigationProps = Omit<ComponentProps<"header">, keyof Named> &
  Named & {
    /** Which app this is: an AppName that leads to its start. */
    name?: ReactNode;
    /** What is at hand on every page, such as a button for the person's account. */
    end?: ReactNode;
    /** A TopNavigationLink for each section. */
    children?: ReactNode;
  };

/** The few sections of an app, at the top of every page. Its name is that of the list of sections. */
export function TopNavigation({
  name,
  end,
  className,
  children,
  "aria-label": label,
  "aria-labelledby": labelledby,
  ...props
}: TopNavigationProps): ReactElement {
  return (
    <header {...props} className={classNames("ink-top-navigation", className)}>
      {name}
      <nav aria-label={label} aria-labelledby={labelledby}>
        {/* Safari passes by a list without marks, unless it is told that it is one. */}
        <ul role="list">{children}</ul>
      </nav>
      {end && <div className="ink-top-navigation-end">{end}</div>}
    </header>
  );
}

export interface TopNavigationLinkProps extends useRender.ComponentProps<"a"> {
  /** The page that is open is in this section. */
  current?: boolean;
}

/** One section. With render, through the app's router. */
export function TopNavigationLink({
  current = false,
  render,
  ref,
  className,
  ...props
}: TopNavigationLinkProps): ReactElement {
  const link = useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: classNames("ink-top-navigation-link", className),
    },
  });
  return <li>{link}</li>;
}
