// Asks for a way back in, and says what happens next in the same page.
import { Button, Form, Heading, Link, Stack, Text } from "@ezolu/inkframe-react";
import { type ReactElement, useState } from "react";
import { useTitle, useWords } from "./language.ts";
import { answer, Email, Entry, show } from "./parts.tsx";

function Recover(): ReactElement {
  const [address, setAddress] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <Entry>
      {sent ? (
        <Sent address={address} again={() => setSent(false)} />
      ) : (
        <Ask
          address={address}
          send={(given) => {
            setAddress(given);
            setSent(true);
          }}
        />
      )}
    </Entry>
  );
}

interface AskProps {
  /** What was given before, if this is not the first time. */
  address: string;
  send: (address: string) => void;
}

function Ask({ address, send }: AskProps): ReactElement {
  const t = useWords();
  useTitle("Get back in");
  const [loading, setLoading] = useState(false);

  async function ask({ email }: Record<string, unknown>): Promise<void> {
    setLoading(true);
    await answer();
    setLoading(false);
    send(String(email));
  }

  return (
    <Stack render={<Form method="post" onFormSubmit={(values) => void ask(values)} />}>
      <Heading level={1}>{t("Get back in")}</Heading>
      <Text tone="muted">{t("We send you a link, and with it you choose a new password.")}</Text>
      <Email autoComplete="email" defaultValue={address} selected={address !== ""} />
      <Button
        type="submit"
        size="comfortable"
        loading={loading}
        loadingLabel={t("Sending the link")}
      >
        {t("Send me a link")}
      </Button>
      <BackToSignIn />
    </Stack>
  );
}

function Sent({ address, again }: { address: string; again: () => void }): ReactElement {
  const t = useWords();
  useTitle("Check your email");
  return (
    <Stack>
      {/* A screen reader goes on from here, where the button it was on has gone. */}
      <Heading level={1} tabIndex={-1} ref={focus}>
        {t("Check your email")}
      </Heading>
      <Text>
        {t("If this address has an account, a link is on its way to it:")}{" "}
        <bdi dir="ltr">{address}</bdi>
      </Text>
      <Text>
        {t(
          "The link works for an hour. If it does not arrive, look among your junk mail, or ask again.",
        )}
      </Text>
      <Text tone="muted">{t("This is an example, so nothing is really sent.")}</Text>
      <Button variant="quiet" size="comfortable" onClick={again}>
        {t("Ask again")}
      </Button>
      <BackToSignIn />
    </Stack>
  );
}

const focus = (heading: HTMLElement | null) => heading?.focus();

function BackToSignIn(): ReactElement {
  const t = useWords();
  return (
    <Text>
      <Link standalone href="sign-in.html">
        {t("Back to signing in")}
      </Link>
    </Text>
  );
}

show(<Recover />);
