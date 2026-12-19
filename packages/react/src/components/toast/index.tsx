import { keepToast, toasterOf } from "@ezolu/inkframe/components/toast";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { XIcon } from "../../generated/icons/index.ts";
import type { Status } from "../../status.tsx";
import { StatusIcon } from "../../status.tsx";
import { Button } from "../button/index.tsx";
import { IconButton } from "../icon-button/index.tsx";

export interface ToastOptions {
  /** What happened. It sets the colour, the icon and how soon a screen reader says it. */
  status: Status;
  /** What happened, in a few words. */
  title: ReactNode;
  /** A sentence more, if it is needed. */
  text?: ReactNode;
  /** What undoes it or puts it right. A toast with one stays until it is dismissed. */
  action?: { label: string; onClick: () => void };
  /**
   * The name of the button that dismisses it, in the page's language. Left out, the one
   * of the Toaster.
   */
  dismissLabel?: string;
}

export interface ToastProps extends ToastOptions {
  /** It has been dismissed, by a person or after its time. Take it away. */
  onDismiss: () => void;
}

/**
 * One toast. Show it with useToast, inside a Toaster, which says it, times it and
 * dismisses it.
 */
export function Toast({
  status,
  title,
  text,
  action,
  dismissLabel = "Dismiss",
  onDismiss,
}: ToastProps): ReactElement {
  const toast = useRef<HTMLDivElement>(null);
  const dismissed = useRef(onDismiss);
  useEffect(() => {
    dismissed.current = onDismiss;
  });
  useEffect(() => keepToast(toast.current!, () => dismissed.current()).stop, []);

  return (
    <div ref={toast} className="ink-toast" data-status={status}>
      <StatusIcon status={status} />
      <div className="ink-toast-body">
        <p className="ink-toast-title">{title}</p>
        {text && <p className="ink-toast-text">{text}</p>}
      </div>
      {action && (
        <Button
          variant="quiet"
          size="compact"
          className="ink-toast-action"
          // The toast goes too, after this.
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
      <IconButton aria-label={dismissLabel} size="compact" className="ink-toast-dismiss">
        <XIcon />
      </IconButton>
    </div>
  );
}

const Show = createContext<(toast: ToastOptions) => void>(() => {
  throw new Error("useToast is used outside a Toaster");
});

/** What shows a toast, in the Toaster around it. */
export function useToast(): (toast: ToastOptions) => void {
  return useContext(Show);
}

export interface ToasterProps {
  /** What a screen reader calls the toasts, such as Notifications, in the page's language. */
  label: string;
  /**
   * The name of the button that dismisses a toast, in the page's language. Given here, it
   * changes with the language in a toast that already shows.
   */
  dismissLabel?: string;
  children?: ReactNode;
}

/** Holds the toasts of the app inside it. Put it round the app once. */
export function Toaster({ label, dismissLabel, children }: ToasterProps): ReactElement {
  const [toasts, setToasts] = useState<(ToastOptions & { id: number })[]>([]);
  const next = useRef(0);
  const show = useCallback(
    (toast: ToastOptions) => setToasts((all) => [...all, { ...toast, id: next.current++ }]),
    [],
  );
  const value = useMemo(() => show, [show]);
  // The region is there before any toast, as a screen reader expects.
  useEffect(() => void toasterOf(document, label), [label]);
  return (
    <Show.Provider value={value}>
      {children}
      {/* In the script's toaster, which goes into a dialog while one is open, so that
          its toasts can still be used. There are toasts only in a browser. */}
      {toasts.length > 0 &&
        createPortal(
          toasts.map(({ id, ...toast }) => (
            <Toast
              key={id}
              {...toast}
              dismissLabel={toast.dismissLabel ?? dismissLabel}
              onDismiss={() => setToasts((all) => all.filter((each) => each.id !== id))}
            />
          )),
          toasterOf(document, label),
        )}
    </Show.Provider>
  );
}
