import {
  AppName,
  IconButton,
  Sidebar,
  SidebarItem,
  SidebarNav,
  Stack,
} from "@ezolu/inkframe-react";
import {
  CalendarIcon,
  LogOutIcon,
  SettingsIcon,
  SproutIcon,
  UsersIcon,
} from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <Sidebar>
      <AppName href="#start">Tansy Lane</AppName>
      <SidebarNav aria-label="Main">
        <SidebarItem href="#beds" aria-current="page">
          <SproutIcon />
          Beds
        </SidebarItem>
        <SidebarItem href="#visits">
          <CalendarIcon />
          Visits
        </SidebarItem>
        <SidebarItem href="#members">
          <UsersIcon />
          Members
        </SidebarItem>
        <SidebarItem href="#settings">
          <SettingsIcon />
          Settings
        </SidebarItem>
      </SidebarNav>
      <Stack direction="row" gap={2} justify="between">
        <span>Ines Okafor</span>
        <IconButton aria-label="Sign out">
          <LogOutIcon />
        </IconButton>
      </Stack>
    </Sidebar>
  );
}
