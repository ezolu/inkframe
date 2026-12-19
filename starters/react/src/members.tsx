// Loads the members, then narrows them to those that match the search and the
// filter, as a person types and chooses, and says how many there are without moving
// the focus. Before React has run, the form sends both to the page, as it would to a
// real app's server.
//
// The loading is simulated, as a real app's request for the list would be. With
// ?offline in the address the first try fails, to show the error and its retry.
// Inviting someone opens a dialog, whose sending is simulated too.
import { announce } from "@ezolu/inkframe/announce";
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  FilterPill,
  Heading,
  Input,
  SearchBox,
  Skeleton,
  Spinner,
  Stack,
  Table,
  useToast,
} from "@ezolu/inkframe-react";
import { type ReactElement, useCallback, useEffect, useRef, useState } from "react";
import members from "../app/members.json" with { type: "json" };
import { Said, useTitle, useWords, type Words } from "./language.ts";
import { show, Signed } from "./parts.tsx";

type Member = (typeof members)[number];

const asked = new URLSearchParams(location.search);
let offline = asked.has("offline");

/** The list as a real app's request would bring it, a moment later, or not at all. */
async function fetchMembers(): Promise<Member[]> {
  await new Promise((done) => setTimeout(done, 600));
  if (offline) {
    offline = false;
    throw new Error("offline");
  }
  return members;
}

/** Those whose name has the words in it, and who have the status if one is chosen. */
function matching(list: Member[], words: string, status: string): Member[] {
  const wanted = words.trim().toLocaleLowerCase();
  return list.filter(
    (member) =>
      member.name.toLocaleLowerCase().includes(wanted) &&
      (status === "" || member.status === status),
  );
}

/** Asked for once, as the page opens. */
const first = fetchMembers();

function Members(): ReactElement {
  const t = useWords();
  const form = useRef<HTMLFormElement>(null);
  const [words, setWords] = useState(asked.get("q") ?? "");
  const [status, setStatus] = useState(asked.get("status") ?? "");
  const [list, setList] = useState<Member[] | "loading" | "failed">("loading");
  const load = useCallback(async () => {
    setList("loading");
    try {
      const loaded = await fetchMembers();
      setList(loaded);
      return true;
    } catch {
      setList("failed");
      return false;
    }
  }, []);
  useEffect(() => {
    first.then(setList, () => setList("failed"));
  }, []);
  const shown = Array.isArray(list) ? matching(list, words, status) : [];

  /** What to say of the list as it is now, and nothing until there is one. */
  const count = shown.length;
  const message = !Array.isArray(list)
    ? undefined
    : count === 0
      ? t("No members match")
      : t(count === 1 ? "1 member" : "{count} members").replace("{count}", `${count}`);
  /** Asks for that to be said, once the list has changed, and leaves the focus where it is. */
  const [telling, tell] = useState<{ pause: number }>();
  useEffect(() => {
    if (!telling) return undefined;
    // It waits until typing pauses, so that it is said once and not at each letter.
    const timer = setTimeout(() => {
      if (message) announce(message, form.current!);
      tell(undefined);
    }, telling.pause);
    return () => clearTimeout(timer);
  }, [telling, message]);

  function clear(): void {
    const address = new URL(location.href);
    for (const name of ["q", "status"]) address.searchParams.delete(name);
    history.replaceState(null, "", address);
    setWords("");
    setStatus("");
    tell({ pause: 0 });
    form.current!.querySelector("input")!.focus();
  }

  async function retry(): Promise<void> {
    // The button goes with the error, so the focus waits in the search.
    form.current!.querySelector("input")!.focus();
    if (await load()) tell({ pause: 0 });
  }

  return (
    <Stack gap={6}>
      <Stack direction="row" justify="between" align="center">
        <Heading level={1}>{t("Members")}</Heading>
        <Invite />
      </Stack>
      <form
        ref={form}
        role="search"
        aria-label={t("Members")}
        action="members.html"
        onSubmit={(event) => {
          event.preventDefault();
          form.current!.querySelector<HTMLElement>(":popover-open")?.hidePopover();
          form.current!.querySelector<HTMLDialogElement>("dialog[open]")?.close();
          tell({ pause: 0 });
        }}
      >
        <Stack direction="row" gap={3} align="center">
          <SearchBox
            name="q"
            aria-label={t("Search members")}
            value={words}
            onChange={(event) => {
              setWords(event.target.value);
              tell({ pause: 500 });
            }}
          />
          <FilterPill
            label={t("Status")}
            name="status"
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              tell({ pause: 0 });
            }}
            options={[
              { value: "", label: t("All") },
              { value: "paid", label: t("Paid") },
              { value: "owing", label: t("Owing") },
            ]}
          >
            <Button type="submit">{t("Apply")}</Button>
          </FilterPill>
          <Button type="submit" variant="quiet">
            {t("Search")}
          </Button>
        </Stack>
      </form>
      {list === "loading" ? (
        <Stack gap={3} role="group" aria-busy="true" aria-label={t("Members")}>
          <Spinner label={t("Loading members")} />
          <Skeleton shape="text" />
          <Skeleton shape="text" />
          <Skeleton shape="text" />
        </Stack>
      ) : list === "failed" ? (
        <ErrorState
          title={t("Members could not be loaded")}
          action={<Button onClick={() => void retry()}>{t("Try again")}</Button>}
        >
          {t("The server did not answer. Nothing was changed.")}
        </ErrorState>
      ) : shown.length > 0 ? (
        <Table aria-label={t("Members")}>
          <thead>
            <tr>
              <th scope="col">{t("Name")}</th>
              <th scope="col">{t("Status")}</th>
              <th scope="col" data-numeric>
                {t("Paid this year")}
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((member) => (
              <tr key={member.name}>
                <th scope="row">
                  <bdi>{member.name}</bdi>
                </th>
                <td>
                  <Badge status={member.status === "paid" ? "success" : "warning"}>
                    {t(member.status === "paid" ? "Paid" : "Owing")}
                  </Badge>
                </td>
                <td data-numeric>
                  <bdi dir="ltr">{member.paid}</bdi>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState
          kind="no-results"
          title={t("No members match")}
          action={
            // A link, so that it clears the address too, before React has run.
            <a
              className="ink-button"
              data-variant="quiet"
              href="members.html"
              onClick={(event) => {
                event.preventDefault();
                clear();
              }}
            >
              {t("Clear filters")}
            </a>
          }
        >
          {t("Try another name, or clear the filters.")}
        </EmptyState>
      )}
    </Stack>
  );
}

/** Asks for someone's address, to invite them. In this example nothing is sent. */
function Invite(): ReactElement {
  const t = useWords();
  const showToast = useToast();
  const [open, setOpen] = useState(false);
  /** A new form each time, as the page's own form is emptied once it has been sent. */
  const [times, setTimes] = useState(0);
  const email = useRef<HTMLInputElement>(null);
  /**
   * What is wrong with the address. The dialog's form is the browser's, which stops a
   * wrong one and says so to the field, but not to a Field of React: that is the app's.
   */
  const [error, setError] = useState<Words>();
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {t("Invite a member")}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next, returnValue) => {
          setOpen(next);
          if (next) return;
          if (returnValue === "send") {
            showToast({
              status: "success",
              title: <Said text="Invitation sent" />,
              text: email.current!.value,
            });
          }
          setTimes(times + 1);
          setError(undefined);
        }}
        title={t("Invite a member")}
        closeLabel={t("Close")}
        actions={
          <>
            <Button type="submit" value="" formNoValidate variant="quiet">
              {t("Cancel")}
            </Button>
            <Button type="submit" value="send">
              {t("Send invitation")}
            </Button>
          </>
        }
      >
        <Field
          key={times}
          label={t("Email address")}
          error={error && t(error)}
          help={t("We send them a link to join the garden.")}
          messages={{
            valueMissing: t("Enter an email address to invite"),
            typeMismatch: t("Enter a full email address, with an @ and what comes after it"),
          }}
        >
          <Input
            ref={email}
            name="email"
            type="email"
            autoComplete="off"
            required
            onInvalid={(event) => {
              event.preventDefault();
              setError(
                event.currentTarget.validity.valueMissing
                  ? "Enter an email address to invite"
                  : "Enter a full email address, with an @ and what comes after it",
              );
              event.currentTarget.focus();
            }}
            onChange={() => setError(undefined)}
          />
        </Field>
      </Dialog>
    </>
  );
}

function Page(): ReactElement {
  useTitle("Members");
  return (
    <Signed page="members.html">
      <Members />
    </Signed>
  );
}

show(<Page />);
