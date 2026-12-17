import { ButtonGroup, IconButton } from "@ezolu/inkframe-react";
import { ArrowLeftIcon, ArrowRightIcon, RotateCcwIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <ButtonGroup aria-label="Steps">
      <IconButton size="compact" aria-label="Step back">
        <ArrowLeftIcon size="compact" />
      </IconButton>
      <IconButton size="compact" aria-label="Start again">
        <RotateCcwIcon size="compact" />
      </IconButton>
      <IconButton size="compact" aria-label="Step forward">
        <ArrowRightIcon size="compact" />
      </IconButton>
    </ButtonGroup>
  );
}
