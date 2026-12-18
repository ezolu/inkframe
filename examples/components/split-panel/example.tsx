import { Button, Card, Field, Heading, Input, SplitPanel, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SplitPanel render={<form />}>
      <Card render={<section />}>
        <Stack>
          <Heading level={2}>About you</Heading>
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
          <Heading level={2}>Your visit</Heading>
          <Field label="What you would like to see">
            <Input name="interest" />
          </Field>
          <Button type="submit">Book a visit</Button>
        </Stack>
      </Card>
    </SplitPanel>
  );
}
