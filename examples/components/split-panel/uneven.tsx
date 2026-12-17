import { Button, Card, Field, Input, SplitPanel, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SplitPanel wider="end" gap={8}>
      <Stack gap={2}>
        <h2 style={{ font: "700 18px/24px var(--ink-font-heading)" }}>Come and see</h2>
        <p style={{ font: "400 14px/20px var(--ink-font-body)" }}>
          Visits are on Saturdays. One of us shows you round, and you can try your hand at a bed.
        </p>
      </Stack>
      <Card>
        <Stack render={<form />}>
          <Field label="Full name">
            <Input name="full-name" autoComplete="name" />
          </Field>
          <Button type="submit">Book a visit</Button>
        </Stack>
      </Card>
    </SplitPanel>
  );
}
