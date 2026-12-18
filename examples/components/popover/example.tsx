import { Button, Popover, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Popover trigger={<Button variant="quiet">Watering</Button>}>
      <Text>Every bed is watered at six, for ten minutes.</Text>
    </Popover>
  );
}
