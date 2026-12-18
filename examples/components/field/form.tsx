import { Button, Field, Form, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Form style={{ display: "grid", gap: 16, maxWidth: 400 }}>
      <Field label="Full name" messages={{ valueMissing: "Enter your full name" }}>
        <Input name="full-name" autoComplete="name" required size="comfortable" />
      </Field>
      <Field
        label="Email address"
        help="We send your receipts here"
        messages={{
          valueMissing: "Enter your email address",
          typeMismatch: "Enter a full email address, such as sofia@example.com",
        }}
      >
        <Input name="email" type="email" autoComplete="email" required size="comfortable" />
      </Field>
      <Button type="submit">Continue</Button>
    </Form>
  );
}
