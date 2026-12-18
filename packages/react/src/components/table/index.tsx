import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

export type TableProps = Omit<ComponentProps<"table">, keyof Named> &
  Named & {
    /** Rows of 56px, or of 44px in "compact", which still leaves a finger room. */
    density?: "default" | "compact";
  };

/**
 * Records in rows, in a place that scrolls when they are wider than it. Its name
 * is the region's, which the keyboard reaches to scroll it. Inside go the
 * table's own elements: a caption, thead, tbody, tr, th with scope, and td.
 */
export function Table({
  density = "default",
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...props
}: TableProps): ReactElement {
  return (
    <div
      className="ink-table-scroll"
      role="region"
      tabIndex={0}
      aria-label={label}
      aria-labelledby={labelledBy}
    >
      <table
        {...props}
        className={classNames("ink-table", className)}
        {...(density !== "default" && { "data-density": density })}
      />
    </div>
  );
}
