import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";

export interface HeadingProps extends ComponentProps<"h1"> {
  /** Its place in the outline of the page: 1 for the page itself, 2 for a section of it. */
  level: 1 | 2 | 3 | 4 | 5 | 6;
  /** How large it looks, when that is not what its level gives it. */
  size?: "page" | "section" | "part";
}

/** The title of a page, or of a part of one. */
export function Heading({ level, size, className, ...props }: HeadingProps): ReactElement {
  const Tag = `h${level}` as const;
  return <Tag {...props} data-size={size} className={classNames("ink-heading", className)} />;
}
