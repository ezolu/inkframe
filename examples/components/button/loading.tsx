import { Button } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <Button loading loadingLabel="Saving">
        Save changes
      </Button>
      <Button variant="quiet" size="compact" loading loadingLabel="Saving">
        Keep as draft
      </Button>
      <Button variant="destructive" size="comfortable" loading loadingLabel="Deleting">
        Delete page
      </Button>
    </div>
  );
}
