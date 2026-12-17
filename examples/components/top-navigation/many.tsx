import { AppName, IconButton, TopNavigation, TopNavigationLink } from "@ezolu/inkframe-react";
import { UserRoundIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <TopNavigation
      aria-label="Main"
      name={<AppName href="#start">Tansy Lane</AppName>}
      end={
        <IconButton aria-label="Your account">
          <UserRoundIcon />
        </IconButton>
      }
    >
      <TopNavigationLink href="#beds">Beds</TopNavigationLink>
      <TopNavigationLink href="#seeds" current>
        Seeds
      </TopNavigationLink>
      <TopNavigationLink href="#members">Members</TopNavigationLink>
      <TopNavigationLink href="#tools">Tools</TopNavigationLink>
      <TopNavigationLink href="#events">Events</TopNavigationLink>
      <TopNavigationLink href="#orders">Orders</TopNavigationLink>
      <TopNavigationLink href="#reports">Reports</TopNavigationLink>
      <TopNavigationLink href="#settings">Settings</TopNavigationLink>
    </TopNavigation>
  );
}
