import { useState } from "react";
import { MessageBubble } from "@ezolu/inkframe-react";

export default function Example() {
  const [sent, setSent] = useState(false);
  function retry() {
    document.getElementById("invitation")?.focus();
    setSent(true);
  }
  return (
    <>
      <MessageBubble
        sender="Mina"
        time="10:21"
        deleted="Message deleted"
        actions={<button type="button">Like</button>}
      >
        Original text
      </MessageBubble>
      <MessageBubble sender="You" outgoing time="10:22" delivery={{ state: "read", label: "Read" }}>
        I found the gate.
      </MessageBubble>
      <MessageBubble
        sender="You"
        outgoing
        continuation
        time="10:23"
        id="invitation"
        delivery={sent ? { state: "sent", label: "Sent" } : { state: "failed", label: "Failed" }}
        actions={
          !sent && (
            <button type="button" onClick={retry}>
              Retry
            </button>
          )
        }
      >
        Come inside.
      </MessageBubble>
      <MessageBubble
        sender="You"
        outgoing
        continuation
        time="10:24"
        delivery={{ state: "sending", label: "Sending" }}
      >
        By the pond.
      </MessageBubble>
    </>
  );
}
