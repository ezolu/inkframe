import type { Status } from "@ezolu/inkframe/status";
import type { ReactElement } from "react";
import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  TriangleExclamationPointIcon,
} from "./generated/icons/index.ts";

export type { Status };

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
