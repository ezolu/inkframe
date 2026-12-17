import { Field, Textarea } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery note">
      <Textarea name="note" rows={3} defaultValue="Ring twice" disabled />
    </Field>
  );
}
