import { Alert } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Alert status="success" title="Changes saved" />
      <Alert status="information" title="Orders sync every hour" />
      <Alert status="warning" title="Two products are out of stock" />
      <Alert status="error" title="The import failed" />
    </div>
  );
}
