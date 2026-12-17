import { IconButton } from "@ezolu/inkframe-react";
import { PencilIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <IconButton size="compact" aria-label="Compact">
        <PencilIcon size="compact" />
      </IconButton>
      <IconButton aria-label="Default">
        <PencilIcon />
      </IconButton>
      <IconButton size="comfortable" aria-label="Comfortable">
        <PencilIcon size="comfortable" />
      </IconButton>
    </div>
  );
}
