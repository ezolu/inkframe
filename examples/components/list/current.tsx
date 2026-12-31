import { Avatar, Badge, Heading, Link, List, ListItem, Stack } from "@ezolu/inkframe-react";
import { CheckIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 480 }}>
      <Stack gap={1}>
        <Heading level={2} size="part">
          Owing
        </Heading>
        <List density="compact">
          <ListItem
            start={<Avatar size="compact" name="Tomás Reyes" decorative />}
            title={
              <>
                <Link standalone href="#tomas" aria-current="true">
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
              <Link standalone href="#amina">
                Amina Yusuf
              </Link>
            }
            end={<bdi dir="ltr">£120.00</bdi>}
          />
          <ListItem
            start={<Avatar size="compact" name="Lena Park" decorative />}
            title={
              <Link standalone href="#lena">
                Lena Park
              </Link>
            }
            end={<bdi dir="ltr">£1,080.00</bdi>}
          />
        </List>
      </Stack>
    </Stack>
  );
}
