import { Field, Stack, Switch } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack gap={6}>
      <Field label="Play a sound">
        <Switch name="sound" defaultChecked disabled />
      </Field>
      <Field label="Tell my phone">
        <Switch name="phone" disabled />
      </Field>
    </Stack>
  );
}
