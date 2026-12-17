import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery city">
      <Input name="city" placeholder="Town or city" />
    </Field>
  );
}
