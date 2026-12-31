import { Button, Stack, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 400 }}>
      <Stack direction="row" justify="between">
        <Text>Amina Yusuf</Text>
        <Button variant="quiet">
          <span>
            View
            <Text render={<span />} visuallyHidden>
              {" "}
              Amina Yusuf
            </Text>
          </span>
        </Button>
      </Stack>
      <Stack direction="row" justify="between">
        <Text>Tomás Reyes</Text>
        <Button variant="quiet">
          <span>
            View
            <Text render={<span />} visuallyHidden>
              {" "}
              Tomás Reyes
            </Text>
          </span>
        </Button>
      </Stack>
    </Stack>
  );
}
