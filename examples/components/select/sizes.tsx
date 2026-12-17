import { Field, Select } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Field label="Compact">
        <Select size="compact">
          <option>Scotland</option>
        </Select>
      </Field>
      <Field label="Default">
        <Select>
          <option>Scotland</option>
        </Select>
      </Field>
      <Field label="Comfortable">
        <Select size="comfortable">
          <option>Scotland</option>
        </Select>
      </Field>
    </div>
  );
}
