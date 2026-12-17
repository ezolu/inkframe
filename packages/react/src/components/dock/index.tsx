import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

export type DockProps = Omit<ComponentProps<"nav">, keyof Named> & Named;

/** The sections of an app at the bottom of a phone, each a DockItem. */
export function Dock({ className, children, ...props }: DockProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-dock", className)}>
      <ul>{children}</ul>
    </nav>
  );
}

export interface DockItemProps extends useRender.ComponentProps<"a"> {
  /** The page that is open is in this section. */
  current?: boolean;
}

/** One section: an icon and its name. With render, through the app's router. */
export function DockItem({
  current = false,
  render,
  ref,
  className,
  ...props
}: DockItemProps): ReactElement {
  const item = useRender({
    defaultTagName: "a",
    render,
    ref,
    props: {
      "aria-current": current ? "page" : undefined,
      ...props,
      className: classNames("ink-dock-item", className),
    },
  });
  return <li>{item}</li>;
}
