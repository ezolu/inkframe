import {
  AppName,
  Sidebar,
  MenuItem,
  SidebarGroup,
  SidebarItem,
  SidebarNav,
  SidebarSwitcher,
} from "@ezolu/inkframe-react";
import {
  BookOpenIcon,
  CalendarIcon,
  CarrotIcon,
  ClipboardListIcon,
  FenceIcon,
  SettingsIcon,
  SproutIcon,
  UsersIcon,
} from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <Sidebar>
      <AppName href="#start">Tansy Lane</AppName>
      <SidebarSwitcher current="Willow Court" icon={<FenceIcon />}>
        <MenuItem aria-current="true">Willow Court</MenuItem>
        <MenuItem>North Meadow</MenuItem>
        <MenuItem>Mill Pond</MenuItem>
      </SidebarSwitcher>
      <SidebarNav grouped aria-label="Main">
        <SidebarGroup heading="Garden">
          <SidebarItem href="#beds">
            <SproutIcon />
            Beds
          </SidebarItem>
          <SidebarItem href="#visits">
            <CalendarIcon />
            Visits
          </SidebarItem>
          <SidebarItem href="#tasks">
            <ClipboardListIcon />
            Tasks
          </SidebarItem>
          <SidebarItem href="#harvest">
            <CarrotIcon />
            Harvest
          </SidebarItem>
          <SidebarItem href="#journal">
            <BookOpenIcon />
            Journal
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup heading="Community">
          <SidebarItem href="#members" current>
            <UsersIcon />
            Members
          </SidebarItem>
          <SidebarItem href="#settings">
            <SettingsIcon />
            Settings
          </SidebarItem>
        </SidebarGroup>
      </SidebarNav>
    </Sidebar>
  );
}
