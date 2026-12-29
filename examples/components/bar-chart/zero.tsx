import { BarChart } from "@ezolu/inkframe-react";
export default function Example() {
  return (
    <BarChart
      empty="No readings yet"
      label="Hourly water use"
      readings={[
        { label: "08:00", value: 0, formatted: "0 L" },
        { label: "09:00", value: 0, formatted: "0 L" },
        { label: "10:00", value: 0, formatted: "0 L" },
      ]}
    />
  );
}
