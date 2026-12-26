// Optional on the official deployment only. Send a fixed event and, for a
// component page, a verified component identifier. Never send the page URL.
import { useState } from "react";
import { Button, Dialog } from "@ezolu/inkframe-react";
import { privatePreview } from "./publication.ts";

const endpoint = import.meta.env.VITE_CATALOGUE_METRICS as string | undefined;
const consentKey = "ink-metrics-v1";
type EventName = "component" | "empty_search" | "install" | "source" | "starter" | "theme";
function allowed() {
  try {
    const saved = JSON.parse(localStorage.getItem(consentKey) ?? "null") as {
      yes: boolean;
      until: number;
    } | null;
    return saved &&
      typeof saved.yes === "boolean" &&
      typeof saved.until === "number" &&
      saved.until > Date.now()
      ? saved.yes
      : undefined;
  } catch {
    return undefined;
  }
}
export function track(event: EventName, component?: string) {
  if (!endpoint || privatePreview(location.origin) || !allowed()) return;
  void fetch(endpoint, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    body: JSON.stringify({ event, component }),
  }).catch(() => {});
}
export function Consent() {
  const enabled = !!endpoint && !privatePreview(location.origin);
  const [open, set] = useState(() => enabled && allowed() === undefined);
  function decide(yes: boolean) {
    try {
      localStorage.setItem(consentKey, JSON.stringify({ yes, until: Date.now() + 180 * 86400000 }));
    } catch {
      /* No stored agreement means no measurement. */
    }
    set(false);
  }
  if (!enabled) return null;
  return (
    <>
      <button type="button" className="outline" onClick={() => set(true)}>
        Analytics preferences
      </button>
      <Dialog
        title="Optional analytics"
        open={open}
        closeLabel="Close"
        onOpenChange={set}
        actions={
          <>
            <Button variant="quiet" onClick={() => decide(false)}>
              Decline
            </Button>
            <Button onClick={() => decide(true)}>Allow analytics</Button>
          </>
        }
      >
        We count component visits, empty searches, copies and downloads to improve the catalogue.
        Your code, search terms and theme stay here. You can change this choice in the footer.{" "}
        <a href="https://ezolu.com/privacy">Privacy notice</a>
      </Dialog>
    </>
  );
}
