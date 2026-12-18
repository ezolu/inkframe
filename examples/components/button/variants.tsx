import { Button } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Button>Save changes</Button>
      <Button variant="quiet">Keep as draft</Button>
      <Button variant="destructive">Delete page</Button>
    </div>
  );
}
