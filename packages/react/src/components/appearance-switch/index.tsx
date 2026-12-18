import {
  type Appearance,
  getAppearance,
  onAppearanceChange,
  setAppearance,
} from "@ezolu/inkframe/appearance";
import { type ComponentProps, type ReactElement, useId, useSyncExternalStore } from "react";
import { classNames } from "../../class-names.ts";
import { turnArrows } from "../../generated/radio-arrows.ts";

export type { Appearance };

// A server cannot know the choice, so a page rendered there starts in System.
const onServer = (): Appearance => "system";

/** What the person has chosen, kept up to date, and what changes it. */
export function useAppearance(): [Appearance, (appearance: Appearance) => void] {
  const appearance = useSyncExternalStore(onAppearanceChange, getAppearance, onServer);
  return [appearance, setAppearance];
}

export interface AppearanceSwitchProps extends Omit<
  ComponentProps<"div">,
  "children" | "role" | "onChange"
> {
  /** The text of each choice, in the page's language. */
  labels?: Record<Appearance, string>;
}

const choices = ["light", "dark", "system"] as const;
const english = { light: "Light", dark: "Dark", system: "System" };

/** Lets a person choose Light, Dark or System for the whole page. */
export function AppearanceSwitch({
  labels = english,
  className,
  onKeyDown,
  ...props
}: AppearanceSwitchProps): ReactElement {
  const name = useId();
  const [appearance, choose] = useAppearance();
  return (
    <div
      aria-label="Appearance"
      {...props}
      role="radiogroup"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // From right to left, the left arrow goes to the next choice in every browser.
        turnArrows(event.nativeEvent);
      }}
      className={classNames("ink-appearance-switch", className)}
    >
      {choices.map((choice) => (
        <label key={choice}>
          <input
            type="radio"
            name={name}
            value={choice}
            checked={appearance === choice}
            onChange={() => choose(choice)}
          />
          {labels[choice]}
        </label>
      ))}
    </div>
  );
}
