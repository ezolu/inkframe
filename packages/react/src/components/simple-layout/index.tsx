import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

export interface SimpleLayoutProps extends Omit<ComponentProps<"div">, "content"> {
  /** A TopNavigation. */
  navigation: ReactNode;
  /** At the middle of the page and up to 1152px wide, or from edge to edge. */
  content?: "centred" | "full";
  /** The link past the navigation, for whoever uses a keyboard, in the page's language. */
  skipLabel?: string;
  /** The id of the content, which that link leads to. */
  contentId?: string;
}

/** A page with its navigation at the top. What is in it is the page's main part. */
export function SimpleLayout({
  navigation,
  content,
  skipLabel = "Skip to content",
  contentId = "content",
  className,
  children,
  ...props
}: SimpleLayoutProps): ReactElement {
  return (
    <div {...props} data-content={content} className={classNames("ink-simple-layout", className)}>
      <a className="ink-simple-layout-skip" href={`#${contentId}`}>
        {skipLabel}
      </a>
      {navigation}
      <main id={contentId} tabIndex={-1} className="ink-simple-layout-content">
        {children}
      </main>
    </div>
  );
}
