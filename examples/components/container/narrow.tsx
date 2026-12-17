import { Button, Container, Field, Input, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Container size="narrow" render={<main />}>
      <Stack render={<form />}>
        <Field label="Full name">
          <Input name="full-name" autoComplete="name" />
        </Field>
        <Button type="submit">Continue</Button>
      </Stack>
    </Container>
  );
}
