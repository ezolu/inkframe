import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { turnArrows } from "../../generated/radio-arrows.ts";

export interface SegmentedControlProps extends Omit<
  ComponentProps<"div">,
  "children" | "role" | "onChange" | "defaultValue"
> {
  /** The name the form sends the chosen value as. */
  name: string;
  options: readonly { value: string; label: string }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** A few views of the same list side by side, one of them chosen. They are radios. */
export function SegmentedControl({
  name,
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  onKeyDown,
  ...props
}: SegmentedControlProps): ReactElement {
  return (
    <div
      {...props}
      role="radiogroup"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        turnArrows(event.nativeEvent);
      }}
      className={classNames("ink-segmented-control", className)}
    >
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            {...(value === undefined
              ? { defaultChecked: option.value === defaultValue }
              : { checked: option.value === value })}
            onChange={() => onValueChange?.(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
