import { IconButton } from "@ezolu/inkframe-react";
import { PencilIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <IconButton disabled aria-label="Edit page">
      <PencilIcon />
    </IconButton>
  );
}
