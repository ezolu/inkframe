import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery city" error="Enter a city that we deliver to">
      <Input name="city" />
    </Field>
  );
}
