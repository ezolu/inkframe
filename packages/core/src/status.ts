// What a message says happened, in HTML and in React alike: an alert, a banner or
// a toast. Its colour, icon and urgency follow from it.
import type { Urgency } from "./announce.ts";

export type Status = "success" | "information" | "warning" | "error";

/** What goes wrong breaks in; good news waits until the screen reader is done. */
export function urgencyOf(status: string | undefined): Urgency {
  return status === "warning" || status === "error" ? "assertive" : "polite";
}

/** The role of a message that is on the page, which a screen reader says as urgently. */
export function roleOf(status: Status): "alert" | "status" {
  return urgencyOf(status) === "assertive" ? "alert" : "status";
}
