import { Button, Divider, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 400 }}>
      <p style={{ font: "400 14px/20px var(--ink-font-body)" }}>
        You look after two beds this year.
      </p>
      <Divider />
      <Button>Ask for a third</Button>
    </Stack>
  );
}
