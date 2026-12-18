import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface AppNameProps extends ComponentProps<"a"> {
  /** The start of the app. Without it the name is text, and no link. */
  href?: string;
}

/** The app's name beside the logo of its theme. */
export function AppName({ className, children, ...props }: AppNameProps): ReactElement {
  const Tag = props.href === undefined ? "span" : "a";
  return (
    <Tag {...props} className={classNames("ink-app-name", className)}>
      <span className="ink-app-name-logo" />
      {children}
    </Tag>
  );
}
