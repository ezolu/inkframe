import { Divider, Stack, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack direction="row" gap={3}>
      <Text render={<span />}>Open today</Text>
      <Divider orientation="vertical" />
      <Text render={<span />}>Water is on</Text>
    </Stack>
  );
}
