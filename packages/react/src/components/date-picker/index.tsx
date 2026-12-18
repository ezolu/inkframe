import { Input as BaseInput } from "@base-ui/react/input";
import { type ReactElement, useEffect, useLayoutEffect, useRef } from "react";
import { classNames } from "../../class-names.ts";
import type { ControlSize } from "../../control-size.ts";
import { type DatePicker as Picker, enhanceDatePicker } from "../../generated/date-picker.ts";
import { CalendarIcon } from "../../generated/icons/index.ts";

/** Why a date cannot be taken, and what to say for each. Left out, InkFrame's English. */
export interface DatePickerMessages {
  /** What is typed is no date. */
  badInput?: string;
  /** Before `min`. */
  rangeUnderflow?: string;
  /** After `max`. */
  rangeOverflow?: string;
  /** One of `unavailable`. */
  unavailable?: string;
}

export interface DatePickerProps extends Omit<
  BaseInput.Props,
  "className" | "size" | "type" | "value" | "defaultValue" | "min" | "max" | "onValueChange"
> {
  /** At first, as it is sent: "2026-12-05". */
  defaultValue?: string;
  /** Set by the app, as it is sent. "" clears it. */
  value?: string;
  /** The earliest date that can be chosen, as it is sent. */
  min?: string;
  /** The latest. */
  max?: string;
  /** Dates between them that cannot be chosen, as they are sent. */
  unavailable?: readonly string[];
  /** The date as it is sent, or "" while there is none that can be. */
  onValueChange?: (value: string) => void;
  /** The name of the button that opens the calendar. */
  calendarLabel?: string;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
  messages?: DatePickerMessages;
  className?: string;
  size?: ControlSize;
}

/**
 * A date that a person types, in the page's language, or picks from a calendar. It is
 * sent as 2026-12-05. Put it in a Field, which names it.
 */
export function DatePicker({
  defaultValue,
  value,
  min,
  max,
  unavailable,
  onValueChange,
  calendarLabel = "Choose a date",
  previousMonthLabel,
  nextMonthLabel,
  messages = {},
  className,
  size,
  name,
  ...props
}: DatePickerProps): ReactElement {
  const root = useRef<HTMLDivElement>(null);
  const picker = useRef<Picker | null>(null);
  const latest = useRef(onValueChange);
  useLayoutEffect(() => {
    latest.current = onValueChange;
  });

  useEffect(() => {
    const element = root.current!;
    const made = enhanceDatePicker(element);
    picker.current = made;
    const changed = () => latest.current?.(made?.value() ?? "");
    element.addEventListener("change", changed);
    return () => {
      element.removeEventListener("change", changed);
      made?.destroy();
      picker.current = null;
    };
  }, []);

  useEffect(() => {
    if (value !== undefined && picker.current && picker.current.value() !== value) {
      picker.current.set(value);
    }
  }, [value]);

  return (
    <div
      ref={root}
      className={classNames("ink-date-picker", className)}
      data-unavailable-dates={unavailable?.join(" ") || undefined}
      data-previous-month={previousMonthLabel}
      data-next-month={nextMonthLabel}
    >
      <BaseInput
        {...props}
        // React would make a date input of it again each time it draws it.
        type="text"
        defaultValue={value ?? defaultValue}
        min={min}
        max={max}
        data-size={size}
        data-bad-input={messages.badInput}
        data-range-underflow={messages.rangeUnderflow}
        data-range-overflow={messages.rangeOverflow}
        data-unavailable={messages.unavailable}
        className="ink-input"
      />
      <input type="hidden" name={name} defaultValue={value ?? defaultValue} />
      <button
        type="button"
        className="ink-button ink-icon-button"
        data-variant="quiet"
        data-size={size}
        aria-label={calendarLabel}
        hidden
      >
        <CalendarIcon />
      </button>
    </div>
  );
}
