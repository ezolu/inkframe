import type { ComponentProps, ReactElement } from "react";
import { classNames } from "../../class-names.ts";
import { CopyButton } from "../copy-button/index.tsx";

export interface CodeBlockProps extends Omit<ComponentProps<"div">, "children"> {
  /** The code, as it is to be copied. */
  children: string;
  /** What a screen reader calls it, such as "Install command", in the page's language. */
  label: string;
  /** The name of its copy button, in the page's language. Without it, there is none. */
  copyLabel?: string;
  /** What a screen reader hears once it has copied. */
  copiedLabel?: string;
  /** What it hears when the browser would not copy. */
  failedLabel?: string;
}

/** Lines of code, such as a command, to read and copy. */
export function CodeBlock({
  children,
  label,
  copyLabel,
  copiedLabel,
  failedLabel,
  className,
  ...props
}: CodeBlockProps): ReactElement {
  return (
    <div {...props} className={classNames("ink-code-block", className)}>
      {/* The keyboard reaches it, to scroll a long line. */}
      <pre role="region" aria-label={label} tabIndex={0}>
        <code>{children}</code>
      </pre>
      {copyLabel && (
        <CopyButton
          value={children}
          aria-label={copyLabel}
          copiedLabel={copiedLabel}
          failedLabel={failedLabel}
        />
      )}
    </div>
  );
}
