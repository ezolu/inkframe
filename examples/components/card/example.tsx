import { Button, Card, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Card style={{ maxWidth: 400 }}>
      <Stack gap={3} align="start">
        <h2 style={{ font: "700 18px/24px var(--ink-font-heading)" }}>Seed swap</h2>
        <p style={{ font: "400 14px/20px var(--ink-font-body)" }}>
          Bring the seeds you have left over, and take home something new.
        </p>
        <Button>Save my place</Button>
      </Stack>
    </Card>
  );
}
