import { Button, Heading, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack direction="row" justify="between">
      <Heading level={2}>Your beds</Heading>
      <Button>Add a bed</Button>
    </Stack>
  );
}
