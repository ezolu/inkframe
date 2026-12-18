import { Combobox, Field } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Supplier">
      <Combobox name="supplier" options={[]} loading loadingLabel="Finding suppliers" />
    </Field>
  );
}
