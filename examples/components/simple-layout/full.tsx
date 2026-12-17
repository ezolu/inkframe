import {
  AppName,
  Card,
  Grid,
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
      content="full"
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
        <Grid>
          <Card>
            <Text>Bed 4 needs water.</Text>
          </Card>
          <Card>
            <Text>Bed 7 is ready to pick.</Text>
          </Card>
          <Card>
            <Text>Bed 12 is free from May.</Text>
          </Card>
        </Grid>
      </Stack>
    </SimpleLayout>
  );
}
