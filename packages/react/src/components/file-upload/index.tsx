import { Input as BaseInput } from "@base-ui/react/input";
import { allowed } from "@ezolu/inkframe/file-check";
import {
  actionLabel,
  type FileState,
  type FileWords,
  fileWords,
  keepListed,
  sayState,
  statusOf,
} from "@ezolu/inkframe/file-upload";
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

export type { FileState };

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
export type FileUploadLabels = FileWords;

export const fileUploadLabels: FileUploadLabels = fileWords;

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

  /** The files listed now, for an upload that ends after its file was removed, or the list went. */
  const listed = useRef(files);
  useEffect(() => {
    listed.current = files;
    // What a form sends is what the list holds of the files that wait for it.
    if (input.current) keepListed(input.current, files);
    return () => {
      listed.current = [];
    };
  }, [files]);
  /** Says what became of a file that is still listed. */
  const say = (entry: Keyed, state: FileState, text: string) => {
    if (input.current && listed.current.some((one) => one.key === entry.key)) {
      sayState(entry.name, state, text, input.current);
    }
  };

  const start = (entry: Keyed) => {
    if (!upload) return;
    change(entry.key, { state: "uploading", progress: undefined, message: undefined });
    say(entry, "uploading", labels.uploading);
    upload({
      name: entry.name,
      file: entry.file,
      progress: (value) => change(entry.key, { progress: value }),
    }).then(
      () => {
        change(entry.key, { state: "complete" });
        say(entry, "complete", labels.complete);
      },
      (error: unknown) => {
        const message = error instanceof Error && error.message ? error.message : labels.failed;
        change(entry.key, { state: "failed", message });
        say(entry, "failed", message);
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
    listed.current = entries;
    for (const entry of entries) {
      if (entry.state === "rejected") say(entry, "rejected", labels.rejected);
      else start(entry);
    }
  };

  const remove = (key: number) => {
    const at = files.findIndex((one) => one.key === key);
    const rest = files.filter((one) => one.key !== key);
    setFiles(rest);
    listed.current = rest;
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
  const status = statusOf(state, labels, message);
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
            {...actionLabel(id, "retry")}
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
          {...actionLabel(id, "remove")}
          onClick={onRemove}
        >
          {labels.remove}
        </button>
      </span>
    </li>
  );
}
