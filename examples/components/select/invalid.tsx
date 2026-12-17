import { Field, Select } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Country" error="Choose the country we deliver to">
      <Select name="country">
        <option value="">Choose a country</option>
        <option>Scotland</option>
        <option>Wales</option>
        <option>Northern Ireland</option>
      </Select>
    </Field>
  );
}
