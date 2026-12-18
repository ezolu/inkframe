import { Button, Toaster, useToast } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Toaster label="Notifications">
      <DeletePage />
    </Toaster>
  );
}

function DeletePage() {
  const showToast = useToast();
  return (
    <Button
      variant="destructive"
      onClick={() =>
        showToast({
          status: "success",
          title: "Page deleted",
          text: "It stays in the bin for 30 days.",
          action: { label: "Undo", onClick: () => {} },
          dismissLabel: "Dismiss",
        })
      }
    >
      Delete page
    </Button>
  );
}
