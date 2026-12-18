// The arrows of a segmented control in a page that reads from right to left, as
// the radios' own script does. Without it, it is a group of radios all the same.
import { turnArrows } from "../../radio-arrows.ts";

document.addEventListener("keydown", (event) => {
  if ((event.target as Element).closest?.(".ink-segmented-control")) turnArrows(event);
});
