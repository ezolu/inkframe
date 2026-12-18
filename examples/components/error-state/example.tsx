import { Button, ErrorState } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <ErrorState title="Members could not be loaded" action={<Button>Try again</Button>}>
      The server did not answer. Nothing was changed.
    </ErrorState>
  );
}
