import {
  Avatar,
  Card,
  Heading,
  Link,
  List,
  ListItem,
  SplitPanel,
  Stack,
  Text,
} from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SplitPanel listDetail="list" wider="end">
      <Stack render={<nav aria-label="Members" />}>
        <Stack gap={1}>
          <Heading level={2} size="part">
            Owing
          </Heading>
          <List density="compact">
            <ListItem
              start={<Avatar size="compact" name="Tomás Reyes" decorative />}
              title={
                <Link standalone href="/members/tomas">
                  Tomás Reyes
                </Link>
              }
              end={<bdi dir="ltr">£45.50</bdi>}
            />
          </List>
        </Stack>
        <Stack gap={1}>
          <Heading level={2} size="part">
            Paid
          </Heading>
          <List density="compact">
            <ListItem
              start={<Avatar size="compact" name="Amina Yusuf" decorative />}
              title={
                <Link standalone href="/members/amina">
                  Amina Yusuf
                </Link>
              }
              end={<bdi dir="ltr">£120.00</bdi>}
            />
            <ListItem
              start={<Avatar size="compact" name="Lena Park" decorative />}
              title={
                <Link standalone href="/members/lena">
                  Lena Park
                </Link>
              }
              end={<bdi dir="ltr">£1,080.00</bdi>}
            />
          </List>
        </Stack>
      </Stack>
      <Stack render={<Card render={<section />} />}>
        <Heading level={2}>Choose a member</Heading>
        <Text tone="muted">Select a name to see their payments.</Text>
      </Stack>
    </SplitPanel>
  );
}
