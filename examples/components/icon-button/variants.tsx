import { IconButton } from "@ezolu/inkframe-react";
import { PencilIcon, PlusIcon, TrashIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <IconButton variant="primary" aria-label="Add page">
        <PlusIcon />
      </IconButton>
      <IconButton aria-label="Edit page">
        <PencilIcon />
      </IconButton>
      <IconButton variant="destructive" aria-label="Delete page">
        <TrashIcon />
      </IconButton>
    </div>
  );
}
