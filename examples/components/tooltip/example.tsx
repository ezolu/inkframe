import { IconButton, Tooltip } from "@ezolu/inkframe-react";
import { DropletIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <Tooltip content="Waters every bed for ten minutes">
      <IconButton aria-label="Water now">
        <DropletIcon />
      </IconButton>
    </Tooltip>
  );
}
