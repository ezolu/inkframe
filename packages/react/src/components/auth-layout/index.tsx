import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

export interface AuthLayoutProps extends ComponentProps<"div"> {
  /** A TopBar, with the app's name. */
  topBar?: ReactNode;
}

/** A page for coming in to an app. What is in it goes on the sheet, the page's main part. */
export function AuthLayout({
  topBar,
  className,
  children,
  ...props
}: AuthLayoutProps): ReactElement {
  return (
    <div {...props} className={classNames("ink-auth-layout", className)}>
      {topBar}
      <main className="ink-auth-layout-sheet">{children}</main>
    </div>
  );
}
