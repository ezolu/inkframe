// Lists the files chosen in an upload and shows how each one goes. Without this
// script the input is an ordinary form field, and its files go with the form.
//
// The list is the element named by the input's aria-controls. The app does the
// uploading: for each allowed file the input gets an "ink-upload" event. To take
// the file on, the app calls preventDefault and then the event's complete() or
// fail(). A file that nobody takes on waits to be sent with the form.
//
// A file's words come from the input's data-* attributes, in the page's language:
// data-waiting, data-uploading, data-complete, data-failed, data-rejected (what is
// allowed, said of a file that is not), data-remove and data-retry.
import { allowed } from "../../file-check.ts";
import {
  actionLabel,
  type FileState,
  type FileWords,
  fileWords,
  keepListed,
  sayState,
  statusOf,
} from "../../file-upload.ts";

export type { FileState };

/** What an "ink-upload" event carries. */
export interface UploadDetail {
  name: string;
  /** What was chosen. A file the page listed from before has none. */
  file?: File;
  /** How much is done, out of 100, once the total is known. */
  progress: (value: number) => void;
  complete: () => void;
  /** With why, in the page's language. Left out, the upload's own words. */
  fail: (message?: string) => void;
}

const words = (input: HTMLInputElement): FileWords =>
  Object.fromEntries(
    Object.entries(fileWords).map(([key, text]) => [key, input.dataset[key] ?? text]),
  ) as unknown as FileWords;

/** The files chosen, kept so that a form sends only those still listed. */
const chosen = new WeakMap<HTMLLIElement, File>();
let made = 0;

function listOf(input: HTMLInputElement): HTMLElement | null {
  const id = input.getAttribute("aria-controls");
  return id ? document.getElementById(id) : null;
}

function inputOf(row: Element): HTMLInputElement | null {
  const list = row.closest(".ink-file-list");
  return list?.id ? document.querySelector(`input[aria-controls="${list.id}"]`) : null;
}

function button(action: "remove" | "retry", text: string, nameId: string): HTMLButtonElement {
  const made = document.createElement("button");
  const { id, "aria-labelledby": labelledBy } = actionLabel(nameId, action);
  made.id = id;
  made.setAttribute("aria-labelledby", labelledBy);
  made.type = "button";
  made.className = "ink-button";
  made.dataset.variant = "quiet";
  made.dataset.size = "compact";
  made.dataset.fileAction = action;
  made.textContent = text;
  return made;
}

/** Writes a row as it is in a state, as React does. */
function show(row: HTMLLIElement, state: FileState, message?: string): void {
  const input = inputOf(row);
  if (!input) return;
  const said = words(input);
  const name = row.querySelector(".ink-file-name")!;
  row.dataset.state = state;
  const status = document.createElement("span");
  status.className = "ink-file-status";
  status.textContent = statusOf(state, said, message);
  const actions = document.createElement("span");
  actions.className = "ink-file-actions";
  if (state === "failed") actions.append(button("retry", said.retry, name.id));
  actions.append(button("remove", said.remove, name.id));
  const parts: Element[] = [name, status];
  if (state === "uploading") {
    const bar = document.createElement("div");
    bar.className = "ink-file-bar";
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-labelledby", name.id);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    parts.push(bar);
  }
  // The row is made again: the focus stays on the same button, or goes to Remove.
  const focused = row.contains(document.activeElement) ? document.activeElement!.id : null;
  row.replaceChildren(...parts, actions);
  if (focused !== null) {
    (
      row.querySelector<HTMLElement>(`[id="${CSS.escape(focused)}"]`) ??
      row.querySelector<HTMLElement>('[data-file-action="remove"]')
    )?.focus();
  }
  // A file the app takes on is no longer sent with the form.
  if (row.parentElement) sync(input, row.parentElement);
}

function start(row: HTMLLIElement): void {
  const input = inputOf(row);
  if (!input) return;
  const said = words(input);
  const name = row.querySelector(".ink-file-name")!.textContent ?? "";
  let taken = false;
  let over = false;
  let done: number | undefined;
  const draw = () => {
    const bar = row.querySelector<HTMLElement>(".ink-file-bar");
    if (!bar || done === undefined) return;
    bar.setAttribute("aria-valuenow", String(done));
    bar.style.setProperty("--ink-file-progress", `${done}%`);
  };
  const end = (state: FileState, message: string) => {
    if (over || !row.isConnected) return;
    over = true;
    show(row, state, state === "failed" ? message : undefined);
    // Said once the app's handler is over, after "Uploading".
    queueMicrotask(() => sayState(name, state, message, input));
  };
  const detail: UploadDetail = {
    name,
    file: chosen.get(row),
    progress(value) {
      if (over) return;
      done = Math.round(Math.min(100, Math.max(0, value)));
      if (taken) draw();
    },
    complete: () => end("complete", said.complete),
    fail: (message = said.failed) => end("failed", message),
  };
  const event = new CustomEvent("ink-upload", { bubbles: true, cancelable: true, detail });
  // Nobody took it on: it waits for the form.
  if (input.dispatchEvent(event)) return;
  taken = true;
  if (over) return;
  show(row, "uploading");
  draw();
  sayState(name, "uploading", said.uploading, input);
}

/** What a form sends is what the list holds. */
function sync(input: HTMLInputElement, list: HTMLElement): void {
  keepListed(
    input,
    [...list.querySelectorAll<HTMLLIElement>(".ink-file")].map((row) => ({
      file: chosen.get(row),
      state: row.dataset.state as FileState,
    })),
  );
}

document.addEventListener("change", ({ target }) => {
  if (!(target instanceof HTMLInputElement) || !target.matches(".ink-file-upload")) return;
  const list = listOf(target);
  if (!list) return;
  const said = words(target);
  const rules = {
    accept: target.accept,
    maxSize: target.dataset.maxSize ? Number(target.dataset.maxSize) : undefined,
  };
  list.replaceChildren();
  const rows = [...(target.files ?? [])].map((file) => {
    const row = document.createElement("li");
    row.className = "ink-file";
    const name = document.createElement("span");
    name.className = "ink-file-name";
    name.id = `ink-file-${++made}`;
    name.textContent = file.name;
    row.append(name);
    chosen.set(row, file);
    list.append(row);
    show(row, allowed(file, rules) ? "waiting" : "rejected");
    return row;
  });
  sync(target, list);
  for (const row of rows) {
    const name = row.querySelector(".ink-file-name")!.textContent;
    if (row.dataset.state === "rejected") sayState(name ?? "", "rejected", said.rejected, target);
    else start(row);
  }
});

document.addEventListener("click", ({ target }) => {
  const action = (target as Element).closest?.<HTMLElement>(".ink-file [data-file-action]");
  const row = action?.closest<HTMLLIElement>(".ink-file");
  const input = row && inputOf(row);
  if (!action || !row || !input) return;
  if (action.dataset.fileAction === "retry") {
    start(row);
    row.querySelector<HTMLElement>('[data-file-action="remove"]')?.focus();
    return;
  }
  const list = row.parentElement!;
  const next = (row.nextElementSibling ?? row.previousElementSibling) as HTMLElement | null;
  row.remove();
  sync(input, list);
  (next?.querySelector<HTMLElement>('[data-file-action="remove"]') ?? input).focus();
});
