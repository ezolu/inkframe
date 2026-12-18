import { Button, EmptyState } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <EmptyState title="No members yet" action={<Button>Add a member</Button>}>
      Members you add appear here.
    </EmptyState>
  );
}
