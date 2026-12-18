import { Checkbox, Field, Stack } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Stack gap={6}>
      <Field label="All orders">
        <Checkbox name="all" indeterminate disabled />
      </Field>
      <Field label="First order">
        <Checkbox name="first" defaultChecked disabled />
      </Field>
      <Field label="Second order">
        <Checkbox name="second" disabled />
      </Field>
    </Stack>
  );
}
