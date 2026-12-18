import { Checkbox, Field, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack gap={6}>
      <Field label="All orders">
        <Checkbox name="all" indeterminate />
      </Field>
      <Field label="First order">
        <Checkbox name="first" defaultChecked />
      </Field>
      <Field label="Second order">
        <Checkbox name="second" />
      </Field>
    </Stack>
  );
}
