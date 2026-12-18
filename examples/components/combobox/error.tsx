import { Combobox, Field } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Supplier">
      <Combobox name="supplier" options={[]} error="Suppliers could not be found. Try again" />
    </Field>
  );
}
