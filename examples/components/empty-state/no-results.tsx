import { Button, EmptyState } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <EmptyState
      kind="no-results"
      title="No members match"
      action={<Button variant="quiet">Clear filters</Button>}
    >
      Try another name, or clear the filters.
    </EmptyState>
  );
}
