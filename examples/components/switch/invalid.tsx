import { Field, Form, Switch } from "@ezolu/inkframe-react";

const fromServer = { "two-step": "Turn this on before you invite anyone" };

export default function Example() {
  return (
    <Form errors={fromServer}>
      <Field label="Sign in with two steps">
        <Switch name="two-step" />
      </Field>
    </Form>
  );
}
