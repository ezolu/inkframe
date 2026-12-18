import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { classNames } from "../../class-names.ts";
import { narrowScreen, openSheet } from "../../generated/overlay.ts";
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

function focusChoice(panel: HTMLElement): void {
  const radio = "input[type=radio]";
  (
    panel.querySelector<HTMLElement>(`${radio}:checked`) ?? panel.querySelector<HTMLElement>(radio)
  )?.focus();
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
  const { ref, triggerRef, id, open } = usePopover<HTMLDialogElement>(
    { side: "below" },
    undefined,
    // At the choice that is made, as Tab into the group would, and not at the first.
    focusChoice,
  );
  const [sheet, setSheet] = useState(false);
  useEffect(() => {
    const panel = ref.current!;
    const closed = () => setSheet(false);
    panel.addEventListener("close", closed);
    return () => panel.removeEventListener("close", closed);
  }, [ref]);
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const shown = options.find((option) => option.value === chosen) ?? options[0];
  const triggerId = `${id}-trigger`;
  return (
    <>
      <button
        type="button"
        ref={triggerRef as React.Ref<HTMLButtonElement>}
        id={triggerId}
        className={classNames("ink-filter-pill", className)}
        data-active={chosen !== options[0]?.value ? "" : undefined}
        popoverTarget={id}
        aria-haspopup="dialog"
        aria-expanded={open || sheet}
        onClick={(event) => {
          // On a phone, a sheet over the page instead of the popover.
          if (!matchMedia(narrowScreen).matches) return;
          event.preventDefault();
          setSheet(true);
          openSheet(ref.current!, event.currentTarget);
          focusChoice(ref.current!);
        }}
      >
        <span className="ink-filter-pill-label">{label}</span>
        <span className="ink-filter-pill-value">{shown?.label}</span>
      </button>
      <dialog
        ref={ref}
        id={id}
        popover="auto"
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
      </dialog>
    </>
  );
}
