import { BarChart } from "@ezolu/inkframe-react";
export default function Example() {
  return (
    <BarChart
      empty="No readings yet"
      label="Daily water use"
      tableToggle={{ show: "Show table", hide: "Hide table" }}
      readings={[
        { label: "1 June", value: 12, formatted: "12 L" },
        { label: "2 June", value: 0, formatted: "0 L" },
        { label: "3 June", value: 6, formatted: "6 L" },
        { label: "4 June", value: 16, formatted: "16 L" },
        { label: "5 June", value: 14, formatted: "14 L" },
        { label: "6 June", value: 20, formatted: "20 L" },
        { label: "7 June", value: 8, formatted: "8 L" },
      ]}
    />
  );
}
