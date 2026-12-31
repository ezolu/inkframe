import {
  Avatar,
  Badge,
  Card,
  Heading,
  Link,
  List,
  ListItem,
  SplitPanel,
  Stack,
  Text,
} from "@ezolu/inkframe-react";
import { ArrowLeftIcon, CheckIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <SplitPanel listDetail="detail" wider="end">
      <Stack render={<nav aria-label="Members" />}>
        <Stack gap={1}>
          <Heading level={2} size="part">
            Owing
          </Heading>
          <List density="compact">
            <ListItem
              start={<Avatar size="compact" name="Tomás Reyes" decorative />}
              title={
                <>
                  <Link standalone href="/members/tomas" aria-current="true">
                    Tomás Reyes
                  </Link>{" "}
                  <Badge>
                    <CheckIcon />
                    Current
                  </Badge>
                </>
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
        <Link standalone data-back="" href="/members" style={{ alignSelf: "start" }}>
          <ArrowLeftIcon /> Back to members
        </Link>
        <Heading level={2}>Tomás Reyes</Heading>
        <Text tone="muted">Joined 14 January 2025</Text>
        <Text>
          Paid this year <bdi dir="ltr">£45.50</bdi>
        </Text>
      </Stack>
    </SplitPanel>
  );
}
