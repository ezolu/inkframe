import { Dock, DockItem } from "@ezolu/inkframe-react";
import { CalendarIcon, SettingsIcon, SproutIcon, UsersIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <Dock aria-label="Main">
      <DockItem href="#beds" aria-current="page">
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
      <DockItem href="#settings">
        <SettingsIcon />
        Settings
      </DockItem>
    </Dock>
  );
}
