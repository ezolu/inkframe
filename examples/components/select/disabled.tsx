import { Field, Select } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Field label="Country">
      <Select name="country" disabled>
        <option>Scotland</option>
        <option>Wales</option>
        <option>Northern Ireland</option>
      </Select>
    </Field>
  );
}
