// Throwaway: which treatment works best for each of five options on Members?
// ?part=list|table|empty|chip|text and ?variant=A|B|C. Compare each independently.
import {
  Avatar,
  Badge,
  Button,
  Chip,
  ChipList,
  EmptyState,
  Field,
  Heading,
  Input,
  Link,
  List,
  ListItem,
  Select,
  Stack,
  Table,
  Text,
} from "@ezolu/inkframe-react";
import { CheckIcon, ChevronRightIcon, EyeIcon, UserRoundIcon } from "@ezolu/inkframe-react/icons";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import members from "../app/members.json" with { type: "json" };
import { type Language, pick, useLanguage, useTitle, useWords } from "./language.ts";
import { PrototypeSwitcher, type Variant } from "./prototype-switcher.tsx";
import "./member-options-prototype.css";

const parts = {
  list: ["List", "Check", "Groups", "Inline"],
  table: ["Table", "All", "Pair", "Totals"],
  empty: ["Empty state", "Stack", "Row", "Reveal"],
  chip: ["Chip", "Names", "Groups", "Index"],
  text: ["Text", "Suffix", "Icon", "Live"],
} as const;
type Part = keyof typeof parts;
const keys = Object.keys(parts) as Part[];
const words = {
  en: {
    current: "Current",
    invite: "Invite",
    view: "View",
    open: "View member",
    compare: "Compare with",
    balance: "Balance",
    none: "No invitations yet",
    saved: "Invitation ready",
    edit: "Edit address",
    another: "Invite another",
    team: "Garden team",
    paying: "Membership payments",
    metric: "Compare by",
    selected: "Showing",
  },
  ar: {
    current: "الحالي",
    invite: "دعوة",
    view: "عرض",
    open: "عرض العضو",
    compare: "مقارنة مع",
    balance: "المتبقي",
    none: "لا توجد دعوات بعد",
    saved: "الدعوة جاهزة",
    edit: "تعديل العنوان",
    another: "دعوة شخص آخر",
    team: "فريق الحديقة",
    paying: "رسوم العضوية",
    metric: "المقارنة حسب",
    selected: "يُعرض الآن",
  },
  ur: {
    current: "موجودہ",
    invite: "دعوت دیں",
    view: "دیکھیں",
    open: "رکن کو دیکھیں",
    compare: "موازنہ کریں",
    balance: "بقایا",
    none: "ابھی کوئی دعوت نہیں",
    saved: "دعوت تیار ہے",
    edit: "پتہ بدلیں",
    another: "مزید دعوت دیں",
    team: "باغ کی ٹیم",
    paying: "رکنیت کی ادائیگیاں",
    metric: "موازنے کی بنیاد",
    selected: "منتخب رکن",
  },
};

const people = members.map((person, id) => ({
  ...person,
  id,
  balance: "£" + (120 - Number(person.paid.slice(1))).toFixed(2),
}));
type Person = (typeof people)[number];
type Demo = {
  variant: Variant;
  current: Person;
  query: URLSearchParams;
  change: (key: string, value: string) => void;
  visit: (person: Person) => void;
  link: (person: Person) => {
    href: string;
    onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  };
};

function Hidden({ children }: { children: ReactNode }) {
  return (
    <Text render={<span />} data-hidden-words="">
      {children}
    </Text>
  );
}

function Status({ person }: { person: Person }) {
  const t = useWords();
  const paid = person.status === "paid";
  return <Badge status={paid ? "success" : "warning"}>{t(paid ? "Paid" : "Owing")}</Badge>;
}

function Profile({ person, live = true }: { person: Person; live?: boolean }) {
  const t = useWords();
  const w = words[useLanguage()];
  return (
    <div className="member-profile" aria-live={live ? "polite" : "off"} aria-atomic="true">
      <Stack direction="row" gap={3}>
        <Avatar name={person.name} decorative size="comfortable" />
        <Stack gap={1}>
          <Text size="small" tone="muted">
            {w.current}
          </Text>
          <Heading level={2} size="part">
            <bdi>{person.name}</bdi>
          </Heading>
        </Stack>
        <Status person={person} />
      </Stack>
      <Stack direction="row" gap={6}>
        <Stack gap={1}>
          <Text tone="muted" size="small">
            {t("Paid this year")}
          </Text>
          <Text size="large">
            <bdi dir="ltr">{person.paid}</bdi>
          </Text>
        </Stack>
        <Stack gap={1}>
          <Text tone="muted" size="small">
            {w.balance}
          </Text>
          <Text size="large">
            <bdi dir="ltr">{person.balance}</bdi>
          </Text>
        </Stack>
      </Stack>
    </div>
  );
}

export function ListOptions({ variant, current, link }: Demo) {
  const t = useWords();
  const w = words[useLanguage()];
  const grouped = variant === "B";
  const inline = variant === "C";
  function rows(group: Person[]) {
    return (
      <List density="compact">
        {group.map((p) => {
          const here = p === current;
          return (
            <ListItem
              key={p.id}
              start={grouped ? <Avatar name={p.name} decorative size="compact" /> : undefined}
              title={
                <Link {...link(p)} aria-current={here ? "true" : undefined}>
                  <bdi>{p.name}</bdi>
                  {here && (
                    <span className="current-word">
                      <CheckIcon />
                      {w.current}
                    </span>
                  )}
                </Link>
              }
              description={
                inline && here ? (
                  <span className="detail-line">
                    {t("Paid this year")} <bdi dir="ltr">{p.paid}</bdi> · {w.balance}{" "}
                    <bdi dir="ltr">{p.balance}</bdi>
                  </span>
                ) : undefined
              }
              end={grouped ? <bdi dir="ltr">{p.paid}</bdi> : <Status person={p} />}
            />
          );
        })}
      </List>
    );
  }
  return (
    <div className={inline ? "inline-rows" : "member-split"}>
      <nav aria-label={t("Members")}>
        {grouped ? (
          <Stack>
            {["owing", "paid"].map((status) => (
              <Stack gap={1} key={status}>
                <Heading level={2} size="part">
                  {t(status === "paid" ? "Paid" : "Owing")}
                </Heading>
                {rows(people.filter((p) => p.status === status))}
              </Stack>
            ))}
          </Stack>
        ) : (
          rows(people)
        )}
      </nav>
      {!inline && <Profile person={current} />}
    </div>
  );
}

export function TableOptions({ variant, current, visit, change, query }: Demo) {
  const w = words[useLanguage()];
  const t = useWords();
  const other =
    people.find((p) => String(p.id) === query.get("peer") && p !== current) ??
    people.find((p) => p !== current)!;
  const pair = variant === "B";
  const columns = pair ? [current, other] : people;
  const metric = query.get("metric") === "balance" ? "balance" : "paid";
  const measures = ["paid", "balance"] as const;
  const label = (key: string) => (key === "paid" ? t("Paid this year") : w.balance);
  function action(p: Person) {
    return p === current ? (
      <span className="current-word">
        <CheckIcon />
        {w.current}
      </span>
    ) : (
      <Button
        variant="quiet"
        onClick={(e) => {
          e.currentTarget.closest<HTMLElement>(".ink-table-scroll")?.focus({ preventScroll: true });

          visit(p);
        }}
      >
        {pair ? w.view : w.open}
        <Hidden>
          {" "}
          <bdi>{p.name}</bdi>
        </Hidden>
      </Button>
    );
  }
  useEffect(() => {
    const head = document.querySelector(".members-demo th[data-marked]");
    const region = head?.closest(".ink-table-scroll");
    if (!head || !region) return;
    const box = head.getBoundingClientRect();
    const frame = region.getBoundingClientRect();
    if (box.x < frame.x || box.x + box.width > frame.x + frame.width)
      region.scrollBy(box.x - frame.x + (box.width - frame.width) / 2, 0);
  }, [current, variant, metric, w, other]);
  if (variant === "C")
    return (
      <Stack>
        <Field label={w.metric} className="compare-choice">
          <Select value={metric} onChange={(e) => change("metric", e.target.value)}>
            {measures.map((k) => (
              <option value={k} key={k}>
                {label(k)}
              </option>
            ))}
          </Select>
        </Field>
        <Table aria-label={w.paying}>
          <thead>
            <tr>
              <th scope="col">{t("Name")}</th>
              {measures.map((k) => (
                <th
                  key={k}
                  scope="col"
                  aria-current={k === metric || undefined}
                  data-marked={k === metric ? "" : undefined}
                >
                  {label(k)} {k === metric && <Badge>{w.current}</Badge>}
                </th>
              ))}
              <th scope="col">
                <Hidden>{w.open}</Hidden>
              </th>
            </tr>
          </thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id}>
                <th scope="row">
                  <bdi>{p.name}</bdi>
                </th>
                {measures.map((k) => (
                  <td key={k} data-marked={k === metric ? "" : undefined}>
                    <bdi dir="ltr">{p[k]}</bdi>
                  </td>
                ))}
                <td>{action(p)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Profile person={current} />
      </Stack>
    );
  return (
    <Stack>
      {pair && (
        <Field className="compare-choice" label={w.compare}>
          <Select dir="ltr" value={other.id} onChange={(e) => change("peer", e.target.value)}>
            {people
              .filter((p) => p !== current)
              .map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
          </Select>
        </Field>
      )}
      <Table aria-label={w.paying} className={pair ? "pair-table" : undefined}>
        <thead>
          <tr>
            <th scope="col">{t("Name")}</th>
            {columns.map((p) => (
              <th
                key={p.id}
                scope="col"
                aria-current={p === current || undefined}
                data-marked={p === current ? "" : undefined}
              >
                <bdi>{p.name}</bdi>
                {p === current && (
                  <div>
                    <Badge>{w.current}</Badge>
                  </div>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {measures.map((k) => (
            <tr key={k}>
              <th scope="row">{label(k)}</th>
              {columns.map((p) => (
                <td key={p.id} data-marked={p === current ? "" : undefined}>
                  <bdi dir="ltr">{p[k]}</bdi>
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">{t("Status")}</th>
            {columns.map((p) => (
              <td key={p.id} data-marked={p === current ? "" : undefined}>
                <Status person={p} />
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">
              <Hidden>{w.open}</Hidden>
            </th>
            {columns.map((p) => (
              <td key={p.id} data-marked={p === current ? "" : undefined}>
                {action(p)}
              </td>
            ))}
          </tr>
        </tbody>
      </Table>
      <Text role="status">
        {w.current} · <bdi>{current.name}</bdi>
      </Text>
    </Stack>
  );
}

export function ChipOptions({ variant, current, link }: Demo) {
  const t = useWords();
  const w = words[useLanguage()];
  function chips(group: Person[]) {
    return (
      <ChipList>
        {group.map((p) => (
          <li key={p.id}>
            <Chip render={<a {...link(p)} />} aria-current={current === p || undefined}>
              {variant === "B" && <UserRoundIcon />}
              <bdi>{p.name}</bdi>
              {current === p ? <CheckIcon /> : variant === "C" && <ChevronRightIcon />}
            </Chip>
          </li>
        ))}
      </ChipList>
    );
  }
  const profile = <Profile person={current} />;
  return (
    <div className={variant === "C" ? "member-split chip-index" : "chip-groups"}>
      {variant === "B" && profile}
      <nav aria-label={t("Members")}>
        {variant === "B" ? (
          <div className="teams">
            {["paid", "owing"].map((status) => (
              <Stack key={status} gap={2}>
                <Heading level={2} size="part">
                  {t(status === "paid" ? "Paid" : "Owing")}
                </Heading>
                {chips(people.filter((p) => p.status === status))}
              </Stack>
            ))}
          </div>
        ) : (
          <Stack align="start" gap={3}>
            <Chip>{w.team}</Chip>
            {chips(people)}
          </Stack>
        )}
      </nav>
      {variant !== "B" && profile}
    </div>
  );
}

export function TextOptions({ variant, current, visit, link }: Demo) {
  const w = words[useLanguage()];
  const t = useWords();
  if (variant === "C")
    return (
      <Stack>
        <nav aria-label={t("Members")} className="name-links">
          {people.map((p) => (
            <Link key={p.id} {...link(p)} aria-current={p === current || undefined}>
              <bdi>{p.name}</bdi>
            </Link>
          ))}
        </nav>
        <Profile person={current} live={false} />
        <div role="status" aria-atomic="true">
          <Hidden>
            {w.selected} <bdi>{current.name}</bdi>. {w.balance}{" "}
            <bdi dir="ltr">{current.balance}</bdi>
          </Hidden>
        </div>
      </Stack>
    );
  const icon = variant === "B";
  return (
    <div className={icon ? "text-tiles" : "member-split"}>
      <List density="compact">
        {people.map((p) => (
          <ListItem
            key={p.id}
            start={icon ? <Avatar decorative name={p.name} /> : undefined}
            title={<bdi>{p.name}</bdi>}
            end={
              <Button variant="quiet" onClick={() => visit(p)}>
                {icon ? <EyeIcon /> : w.view}
                <Hidden>
                  {icon ? w.open : " "} <bdi>{p.name}</bdi>
                </Hidden>
              </Button>
            }
          />
        ))}
      </List>
      <Profile person={current} />
    </div>
  );
}

export function EmptyOptions({
  variant,
  query,
  email,
  setEmail,
  saved,
  setSaved,
}: Demo & {
  email: string;
  setEmail: (value: string) => void;
  saved: boolean;
  setSaved: (value: boolean) => void;
}) {
  const w = words[useLanguage()];
  const t = useWords();
  const [expanded, expand] = useState(false);
  const locked = query.has("locked");
  const form = (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
    >
      <fieldset className="ink-field" disabled={locked}>
        <Field label={t("Email address")}>
          <Input
            dir="ltr"
            autoComplete="off"
            placeholder="alex@example.org"
            required
            type="email"
            size="comfortable"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Button size="comfortable" type="submit">
          {variant === "B" ? w.invite : t("Send invitation")}
        </Button>
      </fieldset>
    </form>
  );
  return (
    <Stack gap={3}>
      {saved ? (
        <div className="invited">
          <Heading level={2}>{w.saved}</Heading>
          <Text role="status">
            <bdi>{email}</bdi> · {t("This is an example, so nothing is really sent.")}
          </Text>
          <Stack direction="row">
            <Button variant="quiet" onClick={() => setSaved(false)}>
              {w.edit}
            </Button>
            <Button
              onClick={() => {
                setEmail("");
                setSaved(false);
              }}
            >
              {w.another}
            </Button>
          </Stack>
        </div>
      ) : (
        <EmptyState
          title={w.none}
          action={
            variant === "C" ? (
              <Stack>
                <Button variant="quiet" aria-expanded={expanded} onClick={() => expand(!expanded)}>
                  {expanded ? t("Cancel") : t("Invite a member")}
                </Button>
                {expanded && form}
              </Stack>
            ) : (
              form
            )
          }
        >
          {t("This is an example, so nothing is really sent.")}
        </EmptyState>
      )}
    </Stack>
  );
}

const layouts = {
  list: ListOptions,
  table: TableOptions,
  chip: ChipOptions,
  text: TextOptions,
  empty: EmptyOptions,
};
const choice = (key: string | null): Variant => (key === "B" || key === "C" ? key : "A");
export function MemberOptionsPrototype() {
  useTitle("Members");
  const t = useWords();
  const language = useLanguage();
  const [query, setQuery] = useState(() => new URLSearchParams(location.search));
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const part = keys.find((k) => k === query.get("part")) ?? "list";
  const variant = choice(query.get("variant"));
  const Layout = layouts[part];
  const current = people.find((p) => String(p.id) === query.get("member")) ?? people[1]!;
  const dark = query.get("theme") === "dark";
  const reveal = query.has("reveal");
  const locked = query.has("locked");
  useEffect(() => {
    document.documentElement.dataset.inkAppearance = dark ? "dark" : "light";
    for (const a of document.querySelectorAll<HTMLAnchorElement>(".ink-top-navigation a"))
      a.inert = true;
  }, [dark]);
  function change(key: string, value: string) {
    const next = new URLSearchParams(query);
    if (key === "member" && part === "table" && variant === "B")
      next.set("peer", String(current.id));
    if (key === "part" && value === part) return;
    if (key === "part") {
      next.set(part, variant);
      next.set("variant", choice(next.get(value)));
      next.delete(value);
    }
    if (value) next.set(key, value);
    else next.delete(key);
    if (window === window.top) history.replaceState(null, "", "?" + next);
    if (key === "lang") pick(value as Language);
    setQuery(next);
  }
  function visit(person: Person) {
    change("member", String(person.id));
  }
  function link(person: Person) {
    const target = new URLSearchParams(query);
    target.set("member", String(person.id));
    return {
      href: "?" + target,
      onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        visit(person);
      },
    };
  }

  return (
    <Stack
      className="members-demo"
      data-part={part}
      data-variant={variant}
      data-reveal={reveal}
      gap={6}
    >
      <nav aria-label="Prototype options" lang="en" dir="ltr" className="part-picker">
        {keys.map((k) => (
          <button key={k} aria-pressed={k === part} onClick={() => change("part", k)}>
            {parts[k][0]} <span>{k === part ? variant : choice(query.get(k))}</span>
          </button>
        ))}
      </nav>
      <Stack direction="row" justify="between" gap={2}>
        <Heading level={1}>
          {part === "empty"
            ? t("Invite a member")
            : part === "table"
              ? words[language].paying
              : t("Members")}
        </Heading>
        {part === "empty" && !saved ? (
          <label className="inspect" lang="en" dir="ltr">
            <input
              type="checkbox"
              checked={locked}
              onChange={() => change("locked", locked ? "" : "1")}
            />{" "}
            Disable fieldset
          </label>
        ) : part === "text" || part === "table" ? (
          <label className="inspect" lang="en" dir="ltr">
            <input
              type="checkbox"
              checked={reveal}
              onChange={() => change("reveal", reveal ? "" : "1")}
            />{" "}
            Reveal hidden text
          </label>
        ) : part === "empty" ? null : (
          <Text tone="muted">{t("{count} members").replace("{count}", String(people.length))}</Text>
        )}
      </Stack>
      <Layout
        {...{ variant, current, query, change, visit, link, email, setEmail, saved, setSaved }}
      />
      <PrototypeSwitcher
        {...{ variant, change, language, dark }}
        name={parts[part][variant === "A" ? 1 : variant === "B" ? 2 : 3]}
      />
    </Stack>
  );
}
