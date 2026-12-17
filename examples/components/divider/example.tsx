import { Button, Divider, Stack, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 400 }}>
      <Text>You look after two beds this year.</Text>
      <Divider />
      <Button>Ask for a third</Button>
    </Stack>
  );
}
