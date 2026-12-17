import { Button, ButtonGroup } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <ButtonGroup aria-label="Page">
      <Button variant="quiet">Copy</Button>
      <Button variant="quiet">Move</Button>
      <Button variant="quiet">Print</Button>
    </ButtonGroup>
  );
}
