import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { type ComponentProps, type ReactElement, useContext } from "react";
import { ChoiceHelp } from "../../choice.tsx";
import { classNames } from "../../class-names.ts";

export interface CheckboxProps extends Omit<
  BaseCheckbox.Root.Props,
  "className" | "render" | "nativeButton" | "children"
> {
  className?: string;
}

/** Something that is so or not. Put it in a Field, or in a Choice of a CheckboxGroup. */
export function Checkbox({ className, ...props }: CheckboxProps): ReactElement {
  const help = useContext(ChoiceHelp);
  return (
    <BaseCheckbox.Root
      {...props}
      className={classNames("ink-checkbox", className)}
      {...(help !== null && {
        render: (its: ComponentProps<"span">) => <span {...its} aria-describedby={help} />,
      })}
    />
  );
}
