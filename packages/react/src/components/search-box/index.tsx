import { Input as BaseInput } from "@base-ui/react/input";
import type { ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { SearchIcon } from "../../generated/icons/index.ts";

export interface SearchBoxProps extends Omit<BaseInput.Props, "className" | "type" | "size"> {
  className?: string;
}

/**
 * A search input with a magnifier before it. Put it in a form with role="search",
 * whose name it has, so that the form sends it without a script.
 */
export function SearchBox({ className, ...props }: SearchBoxProps): ReactElement {
  return (
    <label className={classNames("ink-search-box", className)}>
      <SearchIcon />
      <BaseInput {...props} type="search" className="ink-input" />
    </label>
  );
}
