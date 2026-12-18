import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider";
import { Tabs as Base } from "@base-ui/react/tabs";
import { type ComponentProps, type ReactElement, useState } from "react";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";

/**
 * Which tab is shown: kept by the app, or only named for the start. One of the two has
 * to be given. A page that a server draws would otherwise come without a panel, since
 * which tab is the first is known only in the browser.
 */
type Shown =
  | {
      /** The tab that is shown, where the app keeps it. */
      value: string;
      defaultValue?: never;
    }
  | {
      value?: never;
      /** The tab that is shown at the start. */
      defaultValue: string;
    };

export type TabsProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
  Shown & {
    /** The person, or the app itself, has brought another tab forward. */
    onValueChange?: (value: string) => void;
  };

/** Parts of one thing, shown one at a time. */
export function Tabs({ onValueChange, className, ...props }: TabsProps): ReactElement {
  // The arrow keys follow the line as the page has it, so an app need not say it twice.
  const [direction, setDirection] = useState(useDirection());
  return (
    <DirectionProvider direction={direction}>
      <Base.Root
        {...props}
        onFocusCapture={(event) => {
          setDirection(getComputedStyle(event.currentTarget).direction === "rtl" ? "rtl" : "ltr");
          props.onFocusCapture?.(event);
        }}
        onValueChange={onValueChange}
        className={classNames("ink-tabs", className)}
      />
    </DirectionProvider>
  );
}

export type TabListProps = Omit<ComponentProps<"div">, keyof Named | "role"> & Named;

/** The tabs themselves, in a line. Its name says what they are parts of. */
export function TabList({ className, ...props }: TabListProps): ReactElement {
  return <Base.List {...props} activateOnFocus className={classNames("ink-tab-list", className)} />;
}

export interface TabProps extends Omit<ComponentProps<"button">, "value" | "type" | "disabled"> {
  /** Which panel it shows. */
  value: string;
}

/** Shows the panel of the same value. */
export function Tab({ className, onClick, ...props }: TabProps): ReactElement {
  return (
    <Base.Tab
      {...props}
      onClick={(event) => {
        // The list may have cut off a part of it.
        event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
        onClick?.(event);
      }}
      className={classNames("ink-tab", className)}
    />
  );
}

export interface TabPanelProps extends ComponentProps<"div"> {
  /** The tab that shows it. */
  value: string;
  /** It stays in the page while another is shown, so that what was typed in it is kept. */
  keepMounted?: boolean;
}

/** What a tab shows. */
export function TabPanel({ className, ...props }: TabPanelProps): ReactElement {
  return <Base.Panel {...props} className={classNames("ink-tab-panel", className)} />;
}
