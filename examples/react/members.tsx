// Loads the members, then narrows them to those that match the search and the
// filter, as a person types and chooses, and says how many there are without moving
// the focus. Before React has run, the form sends both to the page, as it would to a
// real app's server.
//
// The loading is simulated, as a real app's request for the list would be. With
// ?offline in the address the first try fails, to show the error and its retry.
import { announce } from "@ezolu/inkframe/announce";
import {
  AppName,
  Badge,
  Button,
  Container,
  EmptyState,
  ErrorState,
  FilterPill,
  Heading,
  SearchBox,
  Skeleton,
  Spinner,
  Stack,
  Table,
} from "@ezolu/inkframe-react";
import { type ReactElement, useCallback, useEffect, useRef, useState } from "react";
import members from "../app/members.json" with { type: "json" };
import theme from "../theme/theme.json" with { type: "json" };
import { useTitle, useWords } from "./language.ts";
import { show } from "./parts.tsx";

const asked = new URLSearchParams(location.search);
let offline = asked.has("offline");

/** The list as a real app's request would bring it, a moment later, or not at all. */
async function fetchMembers(): Promise<typeof members> {
  await new Promise((done) => setTimeout(done, 600));
  if (offline) {
    offline = false;
    throw new Error("offline");
  }
  return members;
}

/** Asked for once, as the page opens. */
const first = fetchMembers();

function Members(): ReactElement {
  const t = useWords();
  useTitle("Members");
  const form = useRef<HTMLFormElement>(null);
  const [words, setWords] = useState(asked.get("q") ?? "");
  const [status, setStatus] = useState(asked.get("status") ?? "");
  const [list, setList] = useState<typeof members | "loading" | "failed">("loading");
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
  const shown = (Array.isArray(list) ? list : []).filter(
    (member) =>
      member.name.toLocaleLowerCase().includes(words.trim().toLocaleLowerCase()) &&
      (status === "" || member.status === status),
  );

  /** Says how many there are once the list has changed, and leaves the focus where it is. */
  /** The count waits until typing pauses, so that it is said once and not at each letter. */
  const telling = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(telling.current), []);

  function tell(nextWords: string, nextStatus: string, pause = 0): void {
    const count = members.filter(
      (member) =>
        member.name.toLocaleLowerCase().includes(nextWords.trim().toLocaleLowerCase()) &&
        (nextStatus === "" || member.status === nextStatus),
    ).length;
    const message =
      count === 0
        ? t("No members match")
        : t(count === 1 ? "1 member" : "{count} members").replace("{count}", `${count}`);
    clearTimeout(telling.current);
    telling.current = setTimeout(() => announce(message, form.current!), pause);
  }

  function clear(): void {
    const address = new URL(location.href);
    for (const name of ["q", "status"]) address.searchParams.delete(name);
    history.replaceState(null, "", address);
    setWords("");
    setStatus("");
    tell("", "");
    form.current!.querySelector("input")!.focus();
  }

  async function retry(): Promise<void> {
    // The button goes with the error, so the focus waits in the search.
    form.current!.querySelector("input")!.focus();
    if (await load()) tell(words, status);
  }

  return (
    <Container>
      <Stack gap={8}>
        <header>
          <AppName>{theme.name}</AppName>
        </header>
        <main>
          <Stack gap={6}>
            <Heading level={1}>{t("Members")}</Heading>
            <form
              ref={form}
              role="search"
              aria-label={t("Members")}
              action="members.html"
              onSubmit={(event) => {
                event.preventDefault();
                form.current!.querySelector<HTMLElement>(":popover-open")?.hidePopover();
                form.current!.querySelector<HTMLDialogElement>("dialog[open]")?.close();
                tell(words, status);
              }}
            >
              <Stack direction="row" gap={3} align="center">
                <SearchBox
                  name="q"
                  aria-label={t("Search members")}
                  value={words}
                  onChange={(event) => {
                    setWords(event.target.value);
                    tell(event.target.value, status, 500);
                  }}
                />
                <FilterPill
                  label={t("Status")}
                  name="status"
                  value={status}
                  onValueChange={(value) => {
                    setStatus(value);
                    tell(words, value);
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
        </main>
      </Stack>
    </Container>
  );
}

show(<Members />);
