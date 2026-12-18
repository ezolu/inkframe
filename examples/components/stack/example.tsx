import { Button, Field, Input, Stack, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack style={{ maxWidth: 400 }}>
      <Text>Three of us water the beds each evening in summer.</Text>
      <Field label="Full name">
        <Input name="full-name" autoComplete="name" />
      </Field>
      <Button>Join the rota</Button>
    </Stack>
  );
}
