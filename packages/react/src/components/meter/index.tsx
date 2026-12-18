import {
  type ComponentProps,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useId,
} from "react";
import { classNames } from "../../class-names.ts";

export interface MeterProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is measured, such as "Storage". */
  label: ReactNode;
  value: number;
  /** Left out, 0. */
  min?: number;
  /** Left out, 100. */
  max?: number;
  /** The amount in the app's own words, such as "7.5 GB of 10 GB". Left out, a percentage. */
  valueText?: string;
  /** Whether the amount is fine or needs care. Neutral, the default, says nothing. */
  status?: "neutral" | "success" | "warning" | "error";
}

/** An amount within a known range, such as storage used. Use Progress for a task that will end. */
export function Meter({
  label,
  value,
  min = 0,
  max = 100,
  valueText,
  status = "neutral",
  className,
  ...props
}: MeterProps): ReactElement {
  const id = useId();
  const share = Math.round(((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100);
  const text = valueText ?? `${share}%`;
  return (
    <div
      {...props}
      className={classNames("ink-meter", className)}
      {...(status !== "neutral" && { "data-status": status })}
    >
      <div className="ink-meter-header">
        <span className="ink-meter-label" id={id}>
          {label}
        </span>
        <span className="ink-meter-value" aria-hidden="true">
          {text}
        </span>
      </div>
      <div
        className="ink-meter-track"
        role="meter"
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        {...(valueText && { "aria-valuetext": valueText })}
        style={{ "--ink-meter-value": `${share}%` } as CSSProperties}
      />
    </div>
  );
}
