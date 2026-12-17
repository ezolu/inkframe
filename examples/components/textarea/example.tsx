import { Field, Textarea } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery note">
      <Textarea name="note" rows={3} placeholder="Where to leave the parcel" />
    </Field>
  );
}
