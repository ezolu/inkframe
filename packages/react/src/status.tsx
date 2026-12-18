import type { ReactElement } from "react";
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  TriangleExclamationPointIcon,
} from "./generated/icons/index.ts";

/** What a message says happened. Its colour, icon and urgency follow from it. */
export type Status = "success" | "information" | "warning" | "error";

/** The same icon for a status in every message, beside words that say it too. */
export function StatusIcon({ status }: { status: Status }): ReactElement {
  const Icon = {
    success: CircleCheckIcon,
    information: InfoIcon,
    warning: TriangleExclamationPointIcon,
    error: CircleXIcon,
  }[status];
  return <Icon />;
}

/** What goes wrong breaks in; good news waits until the screen reader is done. */
export function urgent(status: Status): boolean {
  return status === "warning" || status === "error";
}
