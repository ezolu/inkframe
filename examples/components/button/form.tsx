import { useState } from "react";
import { Button, Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  const [saving, setSaving] = useState(false);
  return (
    <form onSubmit={() => setSaving(true)} style={{ display: "grid", gap: 16, maxWidth: 400 }}>
      <Field label="Title">
        <Input name="title" size="comfortable" />
      </Field>
      <Button type="submit" size="comfortable" loading={saving} loadingLabel="Saving">
        Save changes
      </Button>
    </form>
  );
}
