// Narrows the members to those that match the search and the filter, as a person
// types and chooses, and says how many there are without moving the focus. Before
// React has run, the form sends both to the page, as it would to a real app's server.
import { announce } from "@ezolu/inkframe/announce";
import {
  AppName,
  Badge,
  Button,
  Container,
  EmptyState,
  FilterPill,
  Heading,
  SearchBox,
  Stack,
  Table,
} from "@ezolu/inkframe-react";
import { type ReactElement, useRef, useState } from "react";
import members from "../app/members.json" with { type: "json" };
import theme from "../theme/theme.json" with { type: "json" };
import { useTitle, useWords } from "./language.ts";
import { show } from "./parts.tsx";

const asked = new URLSearchParams(location.search);

function Members(): ReactElement {
  const t = useWords();
  useTitle("Members");
  const form = useRef<HTMLFormElement>(null);
  const [words, setWords] = useState(asked.get("q") ?? "");
  const [status, setStatus] = useState(asked.get("status") ?? "");
  const shown = members.filter(
    (member) =>
      member.name.toLocaleLowerCase().includes(words.trim().toLocaleLowerCase()) &&
      (status === "" || member.status === status),
  );

  /** Says how many there are once the list has changed, and leaves the focus where it is. */
  function tell(nextWords: string, nextStatus: string): void {
    const count = members.filter(
      (member) =>
        member.name.toLocaleLowerCase().includes(nextWords.trim().toLocaleLowerCase()) &&
        (nextStatus === "" || member.status === nextStatus),
    ).length;
    const message =
      count === 0
        ? t("No members match")
        : t(count === 1 ? "1 member" : "{count} members").replace("{count}", `${count}`);
    announce(message, form.current!);
  }

  function clear(): void {
    setWords("");
    setStatus("");
    tell("", "");
    form.current!.querySelector("input")!.focus();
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
                    tell(event.target.value, status);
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
            {shown.length > 0 ? (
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
                  <Button variant="quiet" onClick={clear}>
                    {t("Clear filters")}
                  </Button>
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
