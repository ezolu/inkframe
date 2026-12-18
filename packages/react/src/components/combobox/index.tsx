import { Input as BaseInput } from "@base-ui/react/input";
import { type ReactElement, useEffect, useId, useRef } from "react";
import { classNames } from "../../class-names.ts";
import { enhanceCombobox } from "../../generated/combobox.ts";

/** One option: a text, or a value sent with the text that is shown. */
export type ComboboxOption = string | { value: string; label?: string; disabled?: boolean };

export interface ComboboxProps extends Omit<BaseInput.Props, "className" | "list" | "size"> {
  /** What can be chosen. The product supplies them, and may change them as a person types. */
  options: readonly ComboboxOption[];
  /** The options are still coming. */
  loading?: boolean;
  /** Why the options could not be had. */
  error?: string;
  /** The product filters the options itself, as a search on its server does. */
  filtered?: boolean;
  /** Said while loading. Left out, InkFrame's English. */
  loadingLabel?: string;
  /** Said when nothing matches. */
  noResultsLabel?: string;
  /** Said when one option matches, with {count} where the number goes. */
  resultLabel?: string;
  /** Said when another number match, with {count} where the number goes. */
  resultsLabel?: string;
  /** An option was chosen. */
  onChoose?: (value: string) => void;
  /** The list is always shown under the input, as in the command palette. */
  inline?: boolean;
  className?: string;
}

/**
 * A text input with a list of options under it, which typing filters. A form sends
 * what is in the input.
 */
export function Combobox({
  options,
  loading = false,
  error,
  filtered = false,
  loadingLabel,
  noResultsLabel,
  resultLabel,
  resultsLabel,
  onChoose,
  inline = false,
  className,
  ...props
}: ComboboxProps): ReactElement {
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const chosen = useRef(onChoose);
  useEffect(() => {
    chosen.current = onChoose;
  });

  useEffect(() => {
    const element = root.current!;
    const made = enhanceCombobox(element);
    const choose = (event: Event) => chosen.current?.((event as CustomEvent<string>).detail);
    element.addEventListener("ink-choose", choose);
    return () => {
      element.removeEventListener("ink-choose", choose);
      made.destroy();
    };
  }, []);

  return (
    <div
      ref={root}
      className={classNames("ink-combobox", className)}
      data-inline={inline ? "" : undefined}
      data-state={loading ? "loading" : error ? "error" : undefined}
      data-loading={loadingLabel}
      data-error={error}
      data-unfiltered={filtered ? "" : undefined}
      data-no-results={noResultsLabel}
      data-result={resultLabel}
      data-results={resultsLabel}
    >
      <BaseInput {...props} list={listId} autoComplete="off" className="ink-input" />
      <datalist id={listId}>
        {options.map((option) => {
          const { value, label, disabled } =
            typeof option === "string" ? { value: option } : option;
          return <option key={value} value={value} label={label} disabled={disabled} />;
        })}
      </datalist>
    </div>
  );
}
