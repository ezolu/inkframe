import { useState } from "react";
import { Button, Dialog, Text } from "@ezolu/inkframe-react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Bed details
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Bed 12" closeLabel="Close" placement="end">
        <Text>Four metres by one, in the sun from noon.</Text>
      </Dialog>
    </>
  );
}
