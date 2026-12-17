import { Button, Field, Input, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 400 }}>
      <p style={{ font: "400 14px/20px var(--ink-font-body)" }}>
        Three of us water the beds each evening in summer.
      </p>
      <Field label="Full name">
        <Input name="full-name" autoComplete="name" />
      </Field>
      <Button>Join the rota</Button>
    </Stack>
  );
}
