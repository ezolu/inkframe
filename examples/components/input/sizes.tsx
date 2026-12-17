import { Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Field label="Compact">
        <Input defaultValue="Morven Pottery" size="compact" />
      </Field>
      <Field label="Default">
        <Input defaultValue="Morven Pottery" />
      </Field>
      <Field label="Comfortable">
        <Input defaultValue="Morven Pottery" size="comfortable" />
      </Field>
    </div>
  );
}
