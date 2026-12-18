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
  const groupDisabled = useContext(GroupDisabled);
  return (
    <BaseRadio.Root
      {...props}
      className={classNames("ink-radio", className)}
      // It is the group that is not valid. A radio cannot be, by the rules of aria-invalid.
      render={(its, { disabled }) => {
        // Alone in being disabled, it cannot be where Tab comes to the group, also when it
        // is picked. Without that mark, and as a new element, Base UI gives the place to
        // one that can have focus.
        const passedOver = disabled && !groupDisabled;
        return (
          <span
            {...its}
            {...(passedOver && { "data-composite-item-active": undefined })}
            key={String(passedOver)}
            aria-describedby={help}
            aria-invalid={undefined}
            tabIndex={disabled ? -1 : its.tabIndex}
          />
        );
      }}
    />
  );
}
