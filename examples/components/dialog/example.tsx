import { useState } from "react";
import { Button, Dialog, Field, Input } from "@ezolu/inkframe-react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Rename bed
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Rename bed"
        closeLabel="Close"
        actions={
          <>
            <Button type="submit" value="" formNoValidate variant="quiet">
              Cancel
            </Button>
            <Button type="submit" value="save">
              Save
            </Button>
          </>
        }
      >
        <Field label="Name">
          <Input name="name" defaultValue="Bed 12" />
        </Field>
      </Dialog>
    </>
  );
}
