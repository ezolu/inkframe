import { Field, Textarea } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Field label="Compact">
        <Textarea rows={1} defaultValue="Ring twice" size="compact" />
      </Field>
      <Field label="Default">
        <Textarea rows={1} defaultValue="Ring twice" />
      </Field>
      <Field label="Comfortable">
        <Textarea rows={1} defaultValue="Ring twice" size="comfortable" />
      </Field>
    </div>
  );
}
