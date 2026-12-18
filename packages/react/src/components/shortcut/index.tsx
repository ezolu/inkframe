import { onApple as browserOnApple, shortcutKeys } from "@ezolu/inkframe/components/shortcut";
import { type ComponentProps, Fragment, type ReactElement, useSyncExternalStore } from "react";
import { classNames } from "../../class-names.ts";

export interface ShortcutProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** The keys pressed together, such as "Mod+K". Mod is Command on Apple's computers and Control elsewhere. */
  keys: string;
  /** Names the keys of Apple's computers, or of others, whatever the browser is on. */
  onApple?: boolean;
}

const never = () => () => {};

/** Keys to press together, named as the person's keyboard names them. */
export function Shortcut({ keys, onApple, className, ...props }: ShortcutProps): ReactElement {
  // A server cannot know, so the page starts with the keys of most computers.
  const apple = useSyncExternalStore(never, browserOnApple, () => false);
  return (
    <kbd {...props} className={classNames("ink-shortcut", className)} data-keys={keys}>
      {shortcutKeys(keys, onApple ?? apple).map(({ shown, said }, index) => (
        <Fragment key={index}>
          {/* Said between the keys, so that they are not read as one word. */}
          {index > 0 && <span className="ink-shortcut-said">+</span>}
          <kbd className="ink-shortcut-key">
            {shown === said ? (
              shown
            ) : (
              <>
                <span aria-hidden="true">{shown}</span>
                <span className="ink-shortcut-said">{said}</span>
              </>
            )}
          </kbd>
        </Fragment>
      ))}
    </kbd>
  );
}
