import { Radio as BaseRadio } from "@base-ui/react/radio";
import { type ReactElement, useContext } from "react";
import { ChoiceHelp, GroupDisabled } from "../../choice.tsx";
import { classNames } from "../../class-names.ts";

export interface RadioProps extends Omit<
  BaseRadio.Root.Props<string>,
  "className" | "render" | "nativeButton" | "children"
> {
  className?: string;
}

/** One of several, of which only one can be picked. Put it in a Choice of a RadioGroup. */
export function Radio({ className, ...props }: RadioProps): ReactElement {
  const help = useContext(ChoiceHelp) ?? undefined;
  const disabled = useContext(GroupDisabled);
  return (
    <BaseRadio.Root
      {...props}
      className={classNames("ink-radio", className)}
      // It is the group that is not valid. A radio cannot be, by the rules of aria-invalid.
      render={(its) => (
        <span
          {...its}
          aria-describedby={help}
          aria-invalid={undefined}
          tabIndex={disabled ? -1 : its.tabIndex}
        />
      )}
    />
  );
}
