import { Button } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Button size="compact">Compact</Button>
      <Button>Default</Button>
      <Button size="comfortable">Comfortable</Button>
    </div>
  );
}
