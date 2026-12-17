import { Divider, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack direction="row" gap={3} style={{ font: "400 14px/20px var(--ink-font-body)" }}>
      <span>Open today</span>
      <Divider orientation="vertical" />
      <span>Water is on</span>
    </Stack>
  );
}
