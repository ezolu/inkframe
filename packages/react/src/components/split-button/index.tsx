import type { ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import { ChevronDownIcon } from "../../generated/icons/index.ts";
import type { Named } from "../../named.ts";
import { usePopover } from "../../use-popover.ts";
import { focusItem, triggerKeydown } from "../../generated/menu-keys.ts";
import { Button, type ButtonProps } from "../button/index.tsx";
import { ButtonGroup } from "../button-group/index.tsx";
import { IconButton } from "../icon-button/index.tsx";
import { MenuList } from "../menu/index.tsx";

export type SplitButtonProps = Omit<ButtonProps, "children" | keyof Named> &
  Named & {
    /** What the main half says, and does when pressed. */
    children: ReactNode;
    /** The name of the half that opens the menu, such as "More ways to save". */
    menuLabel: string;
    /** The menu's items, the other ways to do it. */
    menu: ReactNode;
    /** The menu has opened or closed. */
    onOpenChange?: (open: boolean) => void;
  };

/** One action with a button of its own, and a menu of other ways to do it beside it. */
export function SplitButton({
  "aria-label": label,
  "aria-labelledby": labelledBy,
  menuLabel,
  menu,
  onOpenChange,
  variant,
  size,
  className,
  ...props
}: SplitButtonProps): ReactElement {
  const { ref, triggerRef, id, open } = usePopover({ side: "below" }, onOpenChange, (list) => {
    if (!list.contains(document.activeElement)) focusItem(list, "first");
  });
  const triggerId = `${id}-trigger`;
  const named = (
    labelledBy ? { "aria-labelledby": labelledBy } : { "aria-label": label! }
  ) as Named;
  return (
    <div className={classNames("ink-split-button", className)}>
      <ButtonGroup {...named}>
        <Button {...props} variant={variant} size={size} />
        <IconButton
          ref={triggerRef as React.Ref<HTMLButtonElement>}
          id={triggerId}
          variant={variant ?? "primary"}
          size={size}
          popoverTarget={id}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={menuLabel}
          onKeyDown={(event) => triggerKeydown(document.getElementById(id)!, event.nativeEvent)}
        >
          <ChevronDownIcon />
        </IconButton>
      </ButtonGroup>
      <MenuList menuRef={ref} id={id} labelledBy={triggerId}>
        {menu}
      </MenuList>
    </div>
  );
}
