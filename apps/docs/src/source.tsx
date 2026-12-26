import { CopyButton } from "@ezolu/inkframe-react";
import { track } from "./metrics.tsx";

export function Source({ code, name }: { code: string; name: string }) {
  // Colour spans are presentation only. Copy always takes the original string.
  const parts = code.split(
    /("[^"\n]*"|'[^'\n]*'|<\/?[\w.-]+|\b(?:import|from|function|const|export|default|return|true|false)\b)/g,
  );
  return (
    <div className="ink-code-block source">
      <pre role="region" aria-label={`The ${name} of this example`} tabIndex={0}>
        <code>
          {parts.map((part, i) =>
            i % 2 ? (
              <span
                key={i}
                className={
                  /^["']/.test(part) ? "literal" : part.startsWith("<") ? "tag" : "keyword"
                }
              >
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </code>
      </pre>
      <CopyButton
        aria-label={`Copy the ${name}`}
        value={code}
        copiedLabel={`The ${name} is copied`}
        onClick={() => track("source")}
      />
    </div>
  );
}
