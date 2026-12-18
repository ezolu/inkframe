import { Progress } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <Progress label="Importing contacts" value={40} />
      <Progress label="Preparing the export" />
    </div>
  );
}
