import { Button, Toaster, useToast } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Toaster label="Notifications">
      <Save />
    </Toaster>
  );
}

function Save() {
  const showToast = useToast();
  return (
    <Button
      onClick={() =>
        showToast({ status: "success", title: "Changes saved", dismissLabel: "Dismiss" })
      }
    >
      Save changes
    </Button>
  );
}
