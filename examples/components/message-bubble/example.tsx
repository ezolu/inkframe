import { useState } from "react";
import { Avatar, MessageBubble } from "@ezolu/inkframe-react";
export default function Example() {
  const [liked, setLiked] = useState(false);
  return (
    <>
      <MessageBubble
        id="gate"
        sender="Mina"
        avatar={<Avatar name="Mina" decorative size="compact" />}
        time="09:12"
      >
        Meet at بوابة 3?
      </MessageBubble>
      <MessageBubble
        sender="Mina"
        continuation
        time="09:13"
        edited="Edited"
        attachment={<bdi dir="ltr">garden-3.pdf</bdi>}
      >
        Here is the map.
      </MessageBubble>
      <MessageBubble
        sender="You"
        outgoing
        time="09:14"
        delivery={{ state: "sent", label: "Sent" }}
        quote={
          <button
            type="button"
            className="ink-message-quote"
            aria-description="Jump to message from Mina"
            onClick={() => document.getElementById("gate")?.focus()}
          >
            <strong>
              <bdi>Mina</bdi>
            </strong>
            <bdi>Meet at بوابة 3?</bdi>
          </button>
        }
        actions={
          <button type="button" aria-pressed={liked} onClick={() => setLiked(!liked)}>
            <span aria-hidden="true">♥</span> Like {liked ? 3 : 2}
          </button>
        }
      >
        See you there!
      </MessageBubble>
    </>
  );
}
