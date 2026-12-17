import { Button, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack direction="row" justify="between">
      <h2 style={{ font: "700 20px/28px var(--ink-font-heading)" }}>Your beds</h2>
      <Button>Add a bed</Button>
    </Stack>
  );
}
