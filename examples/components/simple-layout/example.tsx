import {
  AppName,
  Button,
  Card,
  Heading,
  IconButton,
  SimpleLayout,
  Stack,
  Text,
  TopNavigation,
  TopNavigationLink,
} from "@ezolu/inkframe-react";
import { UserRoundIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <SimpleLayout
      navigation={
        <TopNavigation
          aria-label="Main"
          name={<AppName href="#start">Tansy Lane</AppName>}
          end={
            <IconButton aria-label="Your account">
              <UserRoundIcon />
            </IconButton>
          }
        >
          <TopNavigationLink href="#beds" current>
            Beds
          </TopNavigationLink>
          <TopNavigationLink href="#seeds">Seeds</TopNavigationLink>
          <TopNavigationLink href="#members">Members</TopNavigationLink>
        </TopNavigation>
      }
    >
      <Stack gap={6}>
        <Heading level={1}>Beds</Heading>
        <Card>
          <Text>Bed 12 is free from May.</Text>
        </Card>
        <div>
          <Button>Ask for a bed</Button>
        </div>
      </Stack>
    </SimpleLayout>
  );
}
