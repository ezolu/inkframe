import {
  type ComponentProps,
  type ReactElement,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { classNames } from "../../class-names.ts";
import { describeShortcut, isShortcut, onApple } from "../../generated/combobox.ts";
import { openModal } from "../../generated/overlay.ts";
import { Button } from "../button/index.tsx";
import { Combobox, type ComboboxProps } from "../combobox/index.tsx";

/** Whether the computer is one of Apple's never changes while the page is open. */
const never = () => () => {};

export interface Command {
  /** What onCommand is given. */
  value: string;
  /** What is shown, and searched. */
  label: string;
  disabled?: boolean;
}

export interface CommandPaletteProps extends Omit<
  ComponentProps<"dialog">,
  "open" | "onClose" | "title"
> {
  /** The name of the palette and of the button that opens it. */
  label: string;
  /** The name of its search field. */
  searchLabel: string;
  /** What can be done. The product supplies them. */
  commands: readonly Command[];
  /** A command was chosen, which closes the palette. */
  onCommand: (value: string) => void;
  /** The keyboard shortcut that opens it, where Mod is Command on Apple's computers and Control elsewhere. false turns it off. */
  shortcut?: string | false;
  /** Words of the search field: loading, no results and how many there are. */
  combobox?: Pick<
    ComboboxProps,
    "loading" | "error" | "loadingLabel" | "noResultsLabel" | "resultLabel" | "resultsLabel"
  >;
}

/**
 * A search over a product's commands, in a dialog that a button opens, and its
 * keyboard shortcut too. The focus goes back to what had it once it closes.
 */
export function CommandPalette({
  label,
  searchLabel,
  commands,
  onCommand,
  shortcut = "Mod+K",
  combobox,
  className,
  ...props
}: CommandPaletteProps): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);
  // Known in the browser alone: a page drawn on a server says Control.
  const apple = useSyncExternalStore(never, onApple, () => false);
  const [round, setRound] = useState(0);

  const open = (trigger: Element | null) => {
    const element = dialog.current!;
    if (element.open) return element.close();
    // Afresh each time, with nothing typed.
    setRound((n) => n + 1);
    openModal(element, trigger);
    requestAnimationFrame(() => element.querySelector("input")?.focus());
  };

  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  });
  useEffect(() => {
    if (!shortcut) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || !isShortcut(shortcut, event, onApple())) return;
      event.preventDefault();
      latest.current(document.activeElement);
    };
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [shortcut]);

  const keys = shortcut ? describeShortcut(shortcut, apple) : null;
  return (
    <>
      <Button
        variant="quiet"
        aria-haspopup="dialog"
        aria-keyshortcuts={keys?.aria}
        onClick={(event) => open(event.currentTarget)}
      >
        {label}
        {keys && (
          <kbd className="ink-command-palette-shortcut" aria-hidden="true">
            {keys.shown}
          </kbd>
        )}
      </Button>
      <dialog
        aria-label={label}
        {...props}
        ref={dialog}
        className={classNames("ink-dialog ink-command-palette", className)}
      >
        <div className="ink-command-palette-body">
          <Combobox
            key={round}
            {...combobox}
            aria-label={searchLabel}
            inline
            options={commands}
            onChoose={(value) => {
              dialog.current!.close(value);
              onCommand(value);
            }}
          />
        </div>
      </dialog>
    </>
  );
}
