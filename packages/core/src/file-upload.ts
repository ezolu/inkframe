// What a file upload does with its files, in HTML and in React alike: the words of
// each state, how urgently a change is said, what the form sends and how a file's
// buttons are named.
import { announce, type Urgency } from "./announce.ts";

/** Where a file has got: chosen, on its way, there, refused by the rules, or lost on the way. */
export type FileState = "waiting" | "uploading" | "complete" | "rejected" | "failed";

/** Every word of an upload, in the page's language. */
export interface FileWords {
  waiting: string;
  uploading: string;
  complete: string;
  failed: string;
  /** What is allowed, said of a file that is not. */
  rejected: string;
  remove: string;
  retry: string;
}

export const fileWords: FileWords = {
  waiting: "Waiting",
  uploading: "Uploading",
  complete: "Uploaded",
  failed: "The upload failed",
  rejected: "This file is not allowed",
  remove: "Remove",
  retry: "Retry",
};

/** What a file's row says of it. A rejection or a failure may give its own reason. */
export function statusOf(state: FileState, words: FileWords, message?: string): string {
  return (state === "rejected" || state === "failed" ? message : undefined) ?? words[state];
}

/** A file that went wrong breaks in, so that a person can act on it at once. */
export function urgencyOf(state: FileState): Urgency {
  return state === "rejected" || state === "failed" ? "assertive" : "polite";
}

/** Has a screen reader say what became of a file, as "report.pdf: Uploaded". */
export function sayState(name: string, state: FileState, text: string, control: Element): void {
  announce(`${name}: ${text}`, control, urgencyOf(state));
}

/**
 * The id and name of a file's Remove or Retry: its own words, then the file's name
 * ("Remove report.pdf"), so that a list of them can be told apart. `nameId` is the
 * id of the element that holds the file's name.
 */
export function actionLabel(
  nameId: string,
  action: "remove" | "retry",
): { id: string; "aria-labelledby": string } {
  const id = `${nameId}-${action}`;
  return { id, "aria-labelledby": `${id} ${nameId}` };
}

/**
 * The files a form sends: those listed that wait for it. One the app has taken on,
 * to upload itself, is not sent again, and neither is one that was rejected.
 */
export function toSend<Listed extends { file?: File; state: FileState }>(
  files: Iterable<Listed>,
): File[] {
  return [...files].flatMap(({ file, state }) => (file && state === "waiting" ? [file] : []));
}

/** Has the input hold what a form sends of the list. */
export function keepListed(
  input: HTMLInputElement,
  files: Iterable<{ file?: File; state: FileState }>,
): void {
  const kept = new DataTransfer();
  for (const file of toSend(files)) kept.items.add(file);
  input.files = kept.files;
}
