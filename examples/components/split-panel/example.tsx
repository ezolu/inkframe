import { Button, Card, Field, Input, SplitPanel, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SplitPanel render={<form />}>
      <Card render={<section />}>
        <Stack>
          <h2 style={{ font: "700 18px/24px var(--ink-font-heading)" }}>About you</h2>
          <Field label="Full name">
            <Input name="full-name" autoComplete="name" />
          </Field>
          <Field label="Phone number">
            <Input name="phone" autoComplete="tel" />
          </Field>
        </Stack>
      </Card>
      <Card render={<section />}>
        <Stack>
          <h2 style={{ font: "700 18px/24px var(--ink-font-heading)" }}>Your visit</h2>
          <Field label="What you would like to see">
            <Input name="interest" />
          </Field>
          <Button type="submit">Book a visit</Button>
        </Stack>
      </Card>
    </SplitPanel>
  );
}
