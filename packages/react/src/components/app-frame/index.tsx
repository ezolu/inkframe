import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

export interface AppFrameProps extends ComponentProps<"div"> {
  /** The words of the first link, which goes past the navigation to the content. */
  skipLabel: string;
  /** A Sidebar, shown from 768px. */
  sidebar?: ReactNode;
  /** A TopBar, shown below 768px. */
  topBar?: ReactNode;
  /** A Dock, shown below 768px. */
  dock?: ReactNode;
  /** The id of the content, where the first link goes. */
  contentId?: string;
}

/** The Ink Frame: navigation on ink around a sheet that holds a page. It knows nothing of the app's routes. */
export function AppFrame({
  skipLabel,
  sidebar,
  topBar,
  dock,
  contentId = "content",
  className,
  children,
  ...props
}: AppFrameProps): ReactElement {
  return (
    <div {...props} className={classNames("ink-app-frame", className)}>
      <a className="ink-app-frame-skip" href={`#${contentId}`}>
        {skipLabel}
      </a>
      {sidebar}
      {topBar}
      <main className="ink-app-frame-sheet" id={contentId} tabIndex={-1}>
        {children}
      </main>
      {dock}
    </div>
  );
}
