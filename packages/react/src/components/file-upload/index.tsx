import { Input as BaseInput } from "@base-ui/react/input";
import { announce } from "@ezolu/inkframe/announce";
import { allowed } from "@ezolu/inkframe/file-check";
import {
  type CSSProperties,
  type ReactElement,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { classNames } from "../../class-names.ts";

/** Where a file has got: chosen, on its way, there, refused by the rules, or lost on the way. */
export type FileState = "waiting" | "uploading" | "complete" | "rejected" | "failed";

/** One file in the list of an upload. */
export interface FileEntry {
  name: string;
  state: FileState;
  /** While it uploads, how much is done out of 100. Left out, the total is not known. */
  progress?: number;
  /** Why it was rejected or failed. Left out, the upload's own words. */
  message?: string;
  /** What was chosen. A file the app lists from before has none. */
  file?: File;
}

/** One file on its way, as the app's upload gets it. */
export interface UploadJob {
  name: string;
  file?: File;
  /** How much is done, out of 100, once the total is known. */
  progress: (value: number) => void;
}

/** Every word of an upload, in the page's language. */
export interface FileUploadLabels {
  waiting: string;
  uploading: string;
  complete: string;
  failed: string;
  /** What is allowed, said of a file that is not. */
  rejected: string;
  remove: string;
  retry: string;
}

export const fileUploadLabels: FileUploadLabels = {
  waiting: "Waiting",
  uploading: "Uploading",
  complete: "Uploaded",
  failed: "The upload failed",
  rejected: "This file is not allowed",
  remove: "Remove",
  retry: "Retry",
};

export interface FileUploadProps extends Omit<
  BaseInput.Props,
  "className" | "type" | "value" | "defaultValue" | "onChange"
> {
  className?: string;
  /** As the input's accept attribute: ".pdf, image/*". A person may choose another file, which is rejected. */
  accept?: string;
  /** The largest file, in bytes. */
  maxSize?: number;
  /**
   * Sends one file. It resolves once the file is there, and throws if it is not,
   * with the reason as its message. Left out, the files wait to be sent with the form.
   */
  upload?: (job: UploadJob) => Promise<void>;
  /** Files listed from before, such as those of a record being edited. */
  defaultFiles?: FileEntry[];
  labels?: Partial<FileUploadLabels>;
}

/** Chooses files, and shows how each one's upload goes. Put it in a Field, which names it. */
export function FileUpload({
  accept,
  maxSize,
  upload,
  defaultFiles = [],
  labels: own,
  className,
  ...props
}: FileUploadProps): ReactElement {
  const labels = { ...fileUploadLabels, ...own };
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const keys = useRef(defaultFiles.length);
  const [files, setFiles] = useState(() => defaultFiles.map((entry, key) => ({ ...entry, key })));
  const [focus, setFocus] = useState<{ key?: number } | null>(null);

  type Keyed = FileEntry & { key: number };
  const change = (key: number, entry: Partial<FileEntry>) =>
    setFiles((all) => all.map((one) => (one.key === key ? { ...one, ...entry } : one)));

  // What a form sends is what the list holds.
  const sync = (all: Keyed[]) => {
    if (!input.current) return;
    const kept = new DataTransfer();
    for (const { file, state } of all) if (file && state !== "rejected") kept.items.add(file);
    input.current.files = kept.files;
  };

  const start = (entry: Keyed) => {
    if (!upload) return;
    change(entry.key, { state: "uploading", progress: undefined, message: undefined });
    announce(`${entry.name}: ${labels.uploading}`, input.current!);
    upload({
      name: entry.name,
      file: entry.file,
      progress: (value) => change(entry.key, { progress: value }),
    }).then(
      () => {
        change(entry.key, { state: "complete" });
        announce(`${entry.name}: ${labels.complete}`, input.current!);
      },
      (error: unknown) => {
        const message = error instanceof Error && error.message ? error.message : labels.failed;
        change(entry.key, { state: "failed", message });
        announce(`${entry.name}: ${message}`, input.current!);
      },
    );
  };

  const choose = (chosen: File[]) => {
    const entries: Keyed[] = chosen.map((file) => ({
      name: file.name,
      file,
      key: keys.current++,
      state: allowed(file, { accept, maxSize }) ? "waiting" : "rejected",
    }));
    setFiles(entries);
    sync(entries);
    for (const entry of entries) {
      if (entry.state === "rejected") announce(`${entry.name}: ${labels.rejected}`, input.current!);
      else start(entry);
    }
  };

  const remove = (key: number) => {
    const at = files.findIndex((one) => one.key === key);
    const rest = files.filter((one) => one.key !== key);
    setFiles(rest);
    sync(rest);
    setFocus({ key: (rest[at] ?? rest[at - 1])?.key });
  };

  useFocus(focus, list, input);

  return (
    <>
      <BaseInput
        {...props}
        ref={input}
        type="file"
        aria-controls={listId}
        accept={accept}
        data-max-size={maxSize}
        className={classNames("ink-file-upload", className)}
        onChange={(event) => choose([...(event.currentTarget.files ?? [])])}
      />
      <ul className="ink-file-list" id={listId} ref={list}>
        {files.map((entry) => (
          <FileItem
            key={entry.key}
            entry={entry}
            labels={labels}
            data-key={entry.key}
            onRemove={() => remove(entry.key)}
            onRetry={() => {
              start(entry);
              setFocus({ key: entry.key });
            }}
          />
        ))}
      </ul>
    </>
  );
}

/** After a file is removed, the next one's Remove has the focus, or else the input. */
function useFocus(
  focus: { key?: number } | null,
  list: RefObject<HTMLUListElement | null>,
  input: RefObject<HTMLInputElement | null>,
): void {
  useEffect(() => {
    if (!focus) return;
    const row = list.current?.querySelector(`[data-key="${focus.key}"]`);
    const button = row?.querySelector<HTMLElement>('[data-file-action="remove"]');
    (button ?? input.current)?.focus();
  }, [focus, list, input]);
}

function FileItem({
  entry: { name, state, progress, message },
  labels,
  onRemove,
  onRetry,
  ...props
}: {
  entry: FileEntry;
  labels: FileUploadLabels;
  onRemove: () => void;
  onRetry: () => void;
  "data-key": number;
}): ReactElement {
  const id = useId();
  const status =
    state === "rejected"
      ? (message ?? labels.rejected)
      : state === "failed"
        ? (message ?? labels.failed)
        : labels[state];
  const known = progress !== undefined;
  const done = known ? Math.round(Math.min(100, Math.max(0, progress))) : 0;
  return (
    <li {...props} className="ink-file" data-state={state}>
      <span className="ink-file-name" id={id}>
        {name}
      </span>
      <span className="ink-file-status">{status}</span>
      {state === "uploading" && (
        <div
          className="ink-file-bar"
          role="progressbar"
          aria-labelledby={id}
          aria-valuemin={0}
          aria-valuemax={100}
          {...(known && {
            "aria-valuenow": done,
            style: { "--ink-file-progress": `${done}%` } as CSSProperties,
          })}
        />
      )}
      <span className="ink-file-actions">
        {state === "failed" && (
          <button
            type="button"
            className="ink-button"
            data-variant="quiet"
            data-size="compact"
            data-file-action="retry"
            aria-describedby={id}
            onClick={onRetry}
          >
            {labels.retry}
          </button>
        )}
        <button
          type="button"
          className="ink-button"
          data-variant="quiet"
          data-size="compact"
          data-file-action="remove"
          aria-describedby={id}
          onClick={onRemove}
        >
          {labels.remove}
        </button>
      </span>
    </li>
  );
}
