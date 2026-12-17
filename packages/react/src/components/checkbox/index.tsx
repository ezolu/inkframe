import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import type { ReactElement } from "react";
import { useChoiceControl } from "../../choice.tsx";
import { classNames } from "../../class-names.ts";

export interface CheckboxProps extends Omit<
  BaseCheckbox.Root.Props,
  "className" | "render" | "nativeButton" | "children"
> {
  className?: string;
}

/** Something that is so or not. Put it in a Field, or in a Choice of a CheckboxGroup. */
export function Checkbox({ className, ...props }: CheckboxProps): ReactElement {
  const inChoice = useChoiceControl();
  return (
    <BaseCheckbox.Root {...props} {...inChoice} className={classNames("ink-checkbox", className)} />
  );
}
