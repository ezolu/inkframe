import { keepToast } from "@ezolu/inkframe/components/toast";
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
import { XIcon } from "../../generated/icons/index.ts";
import type { Status } from "../../status.tsx";
import { StatusIcon } from "../../status.tsx";
import { Button } from "../button/index.tsx";
import { IconButton } from "../icon-button/index.tsx";

export interface ToastOptions {
  /** What happened. It sets the colour, the icon and how soon a screen reader says it. */
  status: Status;
  /** What happened, in a few words. */
  title: string;
  /** A sentence more, if it is needed. */
  text?: string;
  /** What undoes it or puts it right. A toast with one stays until it is dismissed. */
  action?: { label: string; onClick: () => void };
  /** The name of the button that dismisses it, in the page's language. */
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
  children?: ReactNode;
}

/** Holds the toasts of the app inside it. Put it round the app once. */
export function Toaster({ label, children }: ToasterProps): ReactElement {
  const [toasts, setToasts] = useState<(ToastOptions & { id: number })[]>([]);
  const next = useRef(0);
  const show = useCallback(
    (toast: ToastOptions) => setToasts((all) => [...all, { ...toast, id: next.current++ }]),
    [],
  );
  const value = useMemo(() => show, [show]);
  return (
    <Show.Provider value={value}>
      {children}
      <section className="ink-toaster" aria-label={label}>
        {toasts.map(({ id, ...toast }) => (
          <Toast
            key={id}
            {...toast}
            onDismiss={() => setToasts((all) => all.filter((each) => each.id !== id))}
          />
        ))}
      </section>
    </Show.Provider>
  );
}
