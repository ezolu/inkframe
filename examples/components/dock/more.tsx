import { Dock, DockItem, Menu } from "@ezolu/inkframe-react";
import { CalendarIcon, EllipsisIcon, SproutIcon, UsersIcon } from "@ezolu/inkframe-react/icons";

export default function More() {
  return (
    <Dock aria-label="Main">
      <DockItem href="#beds" current>
        <SproutIcon />
        Beds
      </DockItem>
      <DockItem href="#visits">
        <CalendarIcon />
        Visits
      </DockItem>
      <DockItem href="#members">
        <UsersIcon />
        Members
      </DockItem>
      <li>
        {/* The sections that do not fit, in a menu: places to go, so each is a link. */}
        <Menu
          trigger={
            <button type="button" className="ink-dock-item">
              <EllipsisIcon />
              More
            </button>
          }
        >
          <a role="menuitem" tabIndex={-1} className="ink-menu-item" href="#seeds">
            Seeds
          </a>
          <a role="menuitem" tabIndex={-1} className="ink-menu-item" href="#tools">
            Tools
          </a>
          <a role="menuitem" tabIndex={-1} className="ink-menu-item" href="#settings">
            Settings
          </a>
        </Menu>
      </li>
    </Dock>
  );
}
