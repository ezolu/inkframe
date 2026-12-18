import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { classNames } from "./class-names.ts";

export interface NavigationLinkProps extends useRender.ComponentProps<"a"> {
  /** It leads to the page that is open, or to the section that page is in. */
  current?: boolean;
}

/**
 * One link of a navigation's list, for a component that gives it its look by a class.
 * With render, through the app's router.
 */
export function NavigationLink({
  own,
  current = false,
  render,
  ref,
  className,
  ...props
}: NavigationLinkProps & {
  /** The component's own class, such as ink-dock-item. */
  own: string;
}): ReactElement {
  const link = useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: classNames(own, className),
    },
  });
  return <li>{link}</li>;
}
