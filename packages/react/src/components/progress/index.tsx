import {
  type ComponentProps,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useId,
} from "react";
import { classNames } from "../../class-names.ts";

export interface ProgressProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is going on, such as "Uploading receipt.pdf". */
  label: ReactNode;
  /** How much is done, out of 100. Left out, the total is not known yet. */
  value?: number;
}

/** How far a task has got. Use a Meter for an amount that is not a task, such as storage used. */
export function Progress({ label, value, className, ...props }: ProgressProps): ReactElement {
  const id = useId();
  const known = value !== undefined;
  const done = known ? Math.round(Math.min(100, Math.max(0, value))) : 0;
  return (
    <div {...props} className={classNames("ink-progress", className)}>
      <div className="ink-progress-header">
        <span className="ink-progress-label" id={id}>
          {label}
        </span>
        {known && (
          <span className="ink-progress-value" aria-hidden="true">
            {done}%
          </span>
        )}
      </div>
      <div
        className="ink-progress-track"
        role="progressbar"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={100}
        {...(known && {
          "aria-valuenow": done,
          style: { "--ink-progress-value": `${done}%` } as CSSProperties,
        })}
      />
    </div>
  );
}
