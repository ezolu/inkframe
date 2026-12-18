import { IconButton } from "@ezolu/inkframe-react";
import { TrashIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <IconButton variant="destructive" loading loadingLabel="Deleting" aria-label="Delete page">
      <TrashIcon />
    </IconButton>
  );
}
