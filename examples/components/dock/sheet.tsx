import {
  Dock,
  DockItem,
  DockMore,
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
    <Dock aria-label="Main">
      <DockItem href="#beds">
        <SproutIcon />
        Beds
      </DockItem>
      <DockItem href="#visits">
        <CalendarIcon />
        Visits
      </DockItem>
      <DockItem href="#tasks">
        <ClipboardListIcon />
        Tasks
      </DockItem>
      <DockMore label="More" closeLabel="Close" current>
        <SidebarSwitcher current="Willow Court" icon={<FenceIcon />}>
          <MenuItem aria-current="true">Willow Court</MenuItem>
          <MenuItem>North Meadow</MenuItem>
          <MenuItem>Mill Pond</MenuItem>
        </SidebarSwitcher>
        <SidebarNav grouped aria-label="More">
          <SidebarGroup heading="Garden">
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
      </DockMore>
    </Dock>
  );
}
