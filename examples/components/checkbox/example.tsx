import { Checkbox, Field } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Send me a weekly summary" help="It arrives on Monday mornings">
      <Checkbox name="summary" />
    </Field>
  );
}
