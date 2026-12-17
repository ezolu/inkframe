import { Button, Checkbox, Field, Form } from "@ezolu/inkframe-react";

const fromServer = { terms: "Accept the terms to go on" };

export default function Example() {
  return (
    <Form errors={fromServer} style={{ display: "grid", gap: 16 }}>
      <Field label="I accept the terms" messages={{ valueMissing: "Accept the terms to go on" }}>
        <Checkbox name="terms" required />
      </Field>
      <Button type="submit" style={{ justifySelf: "start" }}>
        Continue
      </Button>
    </Form>
  );
}
