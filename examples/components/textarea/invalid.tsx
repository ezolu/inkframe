import { Field, Textarea } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Delivery note" error="Say where to leave the parcel">
      <Textarea name="note" rows={3} />
    </Field>
  );
}
