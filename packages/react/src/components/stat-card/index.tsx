import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";

export type StatCardProps = Omit<ComponentProps<"div">, "children"> & {
  /** What the number is. */
  label: ReactNode;
  value: ReactNode;
  /** How it has changed, or since when, such as a Badge and a few words. */
  detail?: ReactNode;
};

/** One number that matters, with what it is. */
export function StatCard({
  label,
  value,
  detail,
  className,
  ...props
}: StatCardProps): ReactElement {
  return (
    <div {...props} className={classNames("ink-card ink-stat-card", className)}>
      <p className="ink-stat-card-label">{label}</p>
      <p className="ink-stat-card-value">{value}</p>
      {detail !== undefined && <p className="ink-stat-card-detail">{detail}</p>}
    </div>
  );
}
