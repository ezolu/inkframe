import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Reply to">
      <Input name="reply-to" type="email" dir="ltr" defaultValue="sofia@example.com" />
    </Field>
  );
}
