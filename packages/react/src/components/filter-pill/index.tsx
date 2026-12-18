import { type ReactElement, type ReactNode, useState } from "react";
import { classNames } from "../../class-names.ts";
import { usePopover } from "../../use-popover.ts";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterPillProps {
  /** What it filters by, such as Status. */
  label: string;
  /** The name the form sends the chosen value as. */
  name: string;
  /** The first filters nothing, as All does. */
  options: readonly FilterOption[];
  /** The chosen value, when the product keeps it. */
  value?: string;
  defaultValue?: string;
  /** Another value was chosen. */
  onValueChange?: (value: string) => void;
  /** After the choices, such as a button that sends the form when there is no script. */
  children?: ReactNode;
  className?: string;
}

/**
 * A button that shows what a list is filtered by, and opens its choices: beside it
 * on a wide screen, and as a sheet from the bottom on a phone.
 */
export function FilterPill({
  label,
  name,
  options,
  value,
  defaultValue = options[0]?.value ?? "",
  onValueChange,
  children,
  className,
}: FilterPillProps): ReactElement {
  const { ref, id, open } = usePopover({ side: "below" });
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const shown = options.find((option) => option.value === chosen) ?? options[0];
  const triggerId = `${id}-trigger`;
  return (
    <>
      <button
        type="button"
        id={triggerId}
        className={classNames("ink-filter-pill", className)}
        data-active={chosen !== options[0]?.value ? "" : undefined}
        popoverTarget={id}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="ink-filter-pill-label">{label}</span>
        <span className="ink-filter-pill-value">{shown?.label}</span>
      </button>
      <div
        ref={ref}
        id={id}
        popover="auto"
        role="dialog"
        aria-labelledby={triggerId}
        className="ink-popover ink-filter-pill-panel"
      >
        <fieldset className="ink-field" role="radiogroup">
          <legend className="ink-field-label">{label}</legend>
          {options.map((option, index) => (
            <div key={option.value} className="ink-choice">
              <label className="ink-field-label" htmlFor={`${id}-${index}`}>
                {option.label}
              </label>
              <input
                type="radio"
                id={`${id}-${index}`}
                name={name}
                value={option.value}
                checked={option.value === chosen}
                className="ink-radio"
                onChange={() => {
                  setOwn(option.value);
                  onValueChange?.(option.value);
                }}
              />
            </div>
          ))}
        </fieldset>
        {children}
      </div>
    </>
  );
}
