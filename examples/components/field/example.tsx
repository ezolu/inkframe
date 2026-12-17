import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Shop name" help="Customers see it on their receipts">
      <Input name="shop" />
    </Field>
  );
}
