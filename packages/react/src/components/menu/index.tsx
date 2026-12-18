import { cloneElement, type ComponentProps, type ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { focusItem, menuKeydown, triggerKeydown } from "../../generated/menu-keys.ts";
import { mergeRefs } from "../../merge-refs.ts";
import { usePopover } from "../../use-popover.ts";

export interface MenuProps extends Omit<ComponentProps<"div">, "popover" | "id" | "role"> {
  /** The button that opens it. Its name is the menu's name too. */
  trigger: ReactElement<ComponentProps<"button">>;
  /** It has opened or closed. */
  onOpenChange?: (open: boolean) => void;
}

/** Actions to choose from, in a list that opens from a button. */
export function Menu({ trigger, onOpenChange, className, ...props }: MenuProps): ReactElement {
  const { ref, triggerRef, id, open } = usePopover({ side: "below" }, onOpenChange, (menu) => {
    if (!menu.contains(document.activeElement)) focusItem(menu, "first");
  });
  const triggerId = trigger.props.id ?? `${id}-trigger`;
  return (
    <>
      {cloneElement(trigger, {
        ref: mergeRefs(trigger.props.ref, triggerRef),
        id: triggerId,
        popoverTarget: id,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        onKeyDown: (event) => {
          trigger.props.onKeyDown?.(event);
          if (!event.defaultPrevented)
            triggerKeydown(document.getElementById(id)!, event.nativeEvent);
        },
      })}
      <MenuList {...props} menuRef={ref} id={id} labelledBy={triggerId} className={className} />
    </>
  );
}

/** The list itself, for a component that draws its own trigger, as the split button does. */
export function MenuList({
  menuRef,
  labelledBy,
  className,
  onKeyDown,
  ...props
}: Omit<ComponentProps<"div">, "ref"> & {
  menuRef: React.Ref<HTMLDivElement>;
  labelledBy: string;
}): ReactElement {
  return (
    <div
      role="menu"
      aria-labelledby={labelledBy}
      {...props}
      ref={menuRef}
      popover="auto"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) menuKeydown(event.currentTarget, event.nativeEvent);
      }}
      className={classNames("ink-menu", className)}
    />
  );
}

export interface MenuItemProps extends Omit<ComponentProps<"button">, "role" | "type"> {
  /** It deletes something. */
  variant?: "destructive";
}

/** One action of a menu. Choosing it closes the menu. */
export function MenuItem({ variant, className, onClick, ...props }: MenuItemProps): ReactElement {
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      tabIndex={-1}
      data-variant={variant}
      onClick={(event) => {
        onClick?.(event);
        event.currentTarget.closest<HTMLElement>(".ink-menu")?.hidePopover();
      }}
      className={classNames("ink-menu-item", className)}
    />
  );
}

/** A line between groups of items. */
export function MenuSeparator({ className, ...props }: ComponentProps<"hr">): ReactElement {
  return <hr {...props} role="separator" className={classNames("ink-menu-separator", className)} />;
}
