import { useState } from "react";
import { Button, Dialog, Text } from "@ezolu/inkframe-react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Delete bed
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete bed 12?"
        requireChoice
        aria-describedby="delete-what"
        actions={
          <>
            <Button type="submit" value="" variant="quiet">
              Keep bed
            </Button>
            <Button type="submit" value="delete" variant="destructive">
              Delete
            </Button>
          </>
        }
      >
        <Text id="delete-what">Its notes and plantings go with it.</Text>
      </Dialog>
    </>
  );
}
