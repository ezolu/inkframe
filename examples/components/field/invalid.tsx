import { Field, Form, Input } from "@ezolu/inkframe-react";

const fromServer = { email: "Enter a full email address, such as sofia@example.com" };

export default function Example() {
  return (
    <Form errors={fromServer}>
      <Field label="Email address" help="We send your receipts here">
        <Input name="email" type="email" defaultValue="sofia@" />
      </Field>
    </Form>
  );
}
