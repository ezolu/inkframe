import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Order number">
      <Input name="order" defaultValue="41-7702" readOnly />
    </Field>
  );
}
