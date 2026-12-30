import { BarChart } from "@ezolu/inkframe-react";
export default function Example() {
  return (
    <div style={{ maxWidth: 320 }}>
      <BarChart
        empty="No readings yet"
        compact
        label="Hourly water use"
        readings={[
          { label: "08:00", value: 0, formatted: "0 L" },
          { label: "09:00", value: 6, formatted: "6 L" },
          { label: "10:00", value: 14, formatted: "14 L" },
          { label: "11:00", value: 8, formatted: "8 L" },
          { label: "12:00", value: 12, formatted: "12 L" },
          { label: "13:00", value: 0, formatted: "0 L" },
        ]}
      />
    </div>
  );
}
