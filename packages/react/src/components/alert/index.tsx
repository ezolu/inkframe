import type { ReactElement } from "react";
import { alertClasses, message, type MessageProps } from "../../message.tsx";

export type AlertProps = MessageProps;
export type { Status } from "../../status.tsx";

/** Says what happened in one part of a page, beside what it is about. */
export function Alert(props: AlertProps): ReactElement {
  return message(alertClasses, props);
}
