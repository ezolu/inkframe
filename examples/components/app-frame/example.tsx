import {
  AppFrame,
  AppName,
  Button,
  Card,
  Container,
  Dock,
  DockItem,
  Grid,
  Heading,
  IconButton,
  Sidebar,
  SidebarItem,
  SidebarNav,
  Stack,
  Text,
  TopBar,
} from "@ezolu/inkframe-react";
import {
  CalendarIcon,
  LogOutIcon,
  SearchIcon,
  SettingsIcon,
  SproutIcon,
  UsersIcon,
} from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <AppFrame
      skipLabel="Skip to content"
      sidebar={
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
      }
      topBar={
        <TopBar>
          <AppName href="#start">Tansy Lane</AppName>
          <IconButton aria-label="Search">
            <SearchIcon />
          </IconButton>
        </TopBar>
      }
      dock={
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
      }
    >
      <Container size="wide">
        <Stack gap={6}>
          <Heading level={1}>Beds</Heading>
          <Grid render={<ul role="list" />}>
            <Card render={<li />}>
              <Heading level={2} size="part">
                Tomatoes
              </Heading>
              <Text tone="muted">Water them in the evening.</Text>
            </Card>
            <Card render={<li />}>
              <Heading level={2} size="part">
                Runner beans
              </Heading>
              <Text tone="muted">Ready to pick from July.</Text>
            </Card>
            <Card render={<li />}>
              <Heading level={2} size="part">
                Lavender
              </Heading>
              <Text tone="muted">Cut it back after it flowers.</Text>
            </Card>
            <Card render={<li />}>
              <Heading level={2} size="part">
                Potatoes
              </Heading>
              <Text tone="muted">Earth them up twice.</Text>
            </Card>
            <Card render={<li />}>
              <Heading level={2} size="part">
                Strawberries
              </Heading>
              <Text tone="muted">Under a net until August.</Text>
            </Card>
            <Card render={<li />}>
              <Heading level={2} size="part">
                Chard
              </Heading>
              <Text tone="muted">Pick the outer leaves first.</Text>
            </Card>
          </Grid>
          <div>
            <Button>Add a bed</Button>
          </div>
        </Stack>
      </Container>
    </AppFrame>
  );
}
