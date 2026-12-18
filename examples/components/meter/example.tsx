import { Meter } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <Meter label="Seats used" value={12} max={20} valueText="12 of 20" />
      <Meter label="Storage" value={9.2} max={10} valueText="9.2 GB of 10 GB" status="warning" />
    </div>
  );
}
