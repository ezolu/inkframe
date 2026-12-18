import { Button, ButtonGroup } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <ButtonGroup aria-label="Page">
      <Button variant="quiet" disabled>
        Copy
      </Button>
      <Button variant="quiet" loading loadingLabel="Moving">
        Move
      </Button>
      <Button variant="destructive">Delete</Button>
    </ButtonGroup>
  );
}
