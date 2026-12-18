import { Badge } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <Badge>Draft</Badge>
      <Badge status="success">Paid</Badge>
      <Badge status="warning">Due soon</Badge>
      <Badge status="error">Overdue</Badge>
      <Badge status="information">New</Badge>
    </div>
  );
}
