import { SegmentedControl } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SegmentedControl
      aria-label="Show"
      name="show"
      defaultValue="all"
      options={[
        { value: "all", label: "All" },
        { value: "active", label: "Active" },
        { value: "lapsed", label: "Lapsed" },
      ]}
    />
  );
}
