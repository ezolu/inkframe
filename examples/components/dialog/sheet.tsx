import { useState } from "react";
import { Button, Dialog, Text } from "@ezolu/inkframe-react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        What is sown
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="What is sown"
        closeLabel="Close"
        placement="bottom"
        actions={
          <Button type="submit" value="done">
            Done
          </Button>
        }
      >
        <Text>Beans</Text>
        <Text>Leeks</Text>
        <Text>Onions</Text>
        <Text>Carrots</Text>
        <Text>Garlic</Text>
        <Text>Spinach</Text>
        <Text>Lettuce</Text>
        <Text>Peas</Text>
      </Dialog>
    </>
  );
}
