import { Field, Switch } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Take new orders" help="Customers can order while this is on">
      <Switch name="open" />
    </Field>
  );
}
