import { type ComponentProps, type ReactElement, type ReactNode, useState } from "react";
import { EllipsisIcon } from "../../generated/icons/index.ts";
import { Dialog } from "../dialog/index.tsx";
import { Sidebar } from "../sidebar/index.tsx";
import { classNames } from "../../class-names.ts";
import type { Named } from "../../named.ts";
import { NavigationLink, type NavigationLinkProps } from "../../navigation-link.tsx";

export type DockProps = Omit<ComponentProps<"nav">, keyof Named> & Named;

/** The sections of an app at the bottom of a phone, each a DockItem. */
export function Dock({ className, children, ...props }: DockProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-dock", className)}>
      {/* Safari passes by a list without marks, unless it is told that it is one. */}
      <ul role="list">{children}</ul>
    </nav>
  );
}

export type DockItemProps = NavigationLinkProps;

/** One section: an icon and its name. With render, through the app's router. */
export function DockItem(props: DockItemProps): ReactElement {
  return <NavigationLink {...props} own="ink-dock-item" />;
}

export interface DockMoreProps {
  label: string;
  closeLabel: string;
  /** The current page is one of the links in the sheet. */
  current?: boolean;
  /** The sidebar contents, leaving out the links already in the dock. */
  children: ReactNode;
}

/** The last item of the dock, with the rest of the navigation in a bottom sheet. */
export function DockMore({ label, closeLabel, current, children }: DockMoreProps): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button
        type="button"
        className="ink-dock-item"
        aria-haspopup="dialog"
        aria-current={current || undefined}
        onClick={(event) => {
          // A pointer does not focus a button in every browser. Give the dialog a place to return to.
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        <EllipsisIcon />
        {label}
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={label}
        closeLabel={closeLabel}
        placement="bottom"
        className="ink-dock-more"
      >
        <Sidebar render={<div />}>{children}</Sidebar>
      </Dialog>
    </li>
  );
}
