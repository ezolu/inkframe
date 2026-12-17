import { Button } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Button disabled>Save changes</Button>
      <Button variant="quiet" disabled>
        Keep as draft
      </Button>
      <Button variant="destructive" disabled>
        Delete page
      </Button>
    </div>
  );
}
