// Throwaway: can one mark identify the current plan in a list, on cards and
// down a comparison column? Try ?variant=A, B or C on the example plan page.
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Field,
  Heading,
  Input,
  Link,
  List,
  ListItem,
  Stack,
  Table,
  Text,
} from "@ezolu/inkframe-react";
import { CheckIcon } from "@ezolu/inkframe-react/icons";
import { useEffect, useState } from "react";
import billing from "../app/billing.json" with { type: "json" };
import { type Language, pick, useLanguage, useTitle, useWords } from "./language.ts";
import { PrototypeSwitcher, type Variant } from "./prototype-switcher.tsx";
import "./current-plan-prototype.css";

const plans = [
  { name: "Window box", price: "£2.00", members: 8 },
  { name: billing.plan, price: billing.next.amount, members: 40 },
  { name: "Orchard", price: "£12.00", members: 100 },
];
const words = {
  en: {
    current: "Current",
    perMonth: "a month",
    capacity: "Up to {n} members",
    pick: "Choose",
    monthly: "Monthly cost",
    limit: "Member limit",
    choose: "Choose plan",
    compare: "Compare plans",
    contact: "Invoice email",
    empty: "No invoice email yet",
    help: "Add an address for the garden’s monthly invoices.",
    add: "Add email",
    edit: "Edit email",
    saved: "Invoice email added",
    note: "Try another plan. Nothing is charged or sent.",
  },
  ar: {
    current: "الحالية",
    perMonth: "شهريًا",
    capacity: "عدد الأعضاء حتى {n}",
    pick: "اختر",
    monthly: "التكلفة الشهرية",
    limit: "الحد الأقصى للأعضاء",
    choose: "اختر الخطة",
    compare: "مقارنة الخطط",
    contact: "بريد الفواتير",
    empty: "لا يوجد بريد للفواتير بعد",
    help: "أضف عنوانًا لفواتير الحديقة الشهرية.",
    add: "أضف البريد",
    edit: "تعديل البريد",
    saved: "تمت إضافة بريد الفواتير",
    note: "لن تُخصم رسوم ولن يُرسل أي بريد.",
  },
  ur: {
    current: "موجودہ",
    perMonth: "ماہانہ",
    capacity: "{n} ارکان تک",
    pick: "منتخب کریں",
    monthly: "ماہانہ لاگت",
    limit: "ارکان کی حد",
    choose: "منصوبہ منتخب کریں",
    compare: "منصوبوں کا موازنہ",
    contact: "رسید کی ای میل",
    empty: "رسید کے لیے ای میل موجود نہیں",
    help: "باغ کی ماہانہ رسیدوں کے لیے ایک ای میل پتہ شامل کریں۔",
    add: "ای میل شامل کریں",
    edit: "ای میل بدلیں",
    saved: "ای میل شامل ہو گئی",
    note: "کوئی رقم نہیں لی جائے گی اور کوئی پیغام نہیں بھیجا جائے گا۔",
  },
};

function Hidden({ children }: { children: string }) {
  return (
    <Text render={<span />} data-visually-hidden="">
      {children}
    </Text>
  );
}

type Choice = {
  current: string;
  choose: (name: string) => void;
  query: URLSearchParams;
};

export function VariantA({ current, choose, query }: Choice) {
  const w = words[useLanguage()];
  return (
    <nav aria-label={w.compare}>
      <List>
        {plans.map(({ name, price, members }) => {
          const target = new URLSearchParams(query);
          target.set("plan", name);
          return (
            <ListItem
              key={name}
              title={
                <Link
                  standalone
                  href={"?" + target}
                  aria-current={current === name}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    choose(name);
                  }}
                >
                  <bdi>{name}</bdi>
                  <Hidden>{" · " + w.monthly + " " + price}</Hidden>
                </Link>
              }
              description={w.limit + " · " + members}
              end={
                <>
                  {name === current && <Badge>{w.current}</Badge>}
                  <bdi dir="ltr">{price}</bdi>
                </>
              }
            />
          );
        })}
      </List>
    </nav>
  );
}

function PlanAction({ name, current, choose }: Omit<Choice, "query"> & { name: string }) {
  const w = words[useLanguage()];
  return (
    <Button variant="quiet" disabled={current === name} onClick={() => choose(name)}>
      {current === name ? w.current : w.choose}
      <Hidden>{" " + name}</Hidden>
    </Button>
  );
}

export function VariantB(props: Choice) {
  const w = words[useLanguage()];
  return (
    <ul className="plan-cards" role="list">
      {plans.map(({ name, price, members }) => (
        <Card key={name} render={<li />} tabIndex={-1} aria-current={name === props.current}>
          <div className="plan-details">
            <Heading level={3}>
              <bdi>{name}</bdi>
            </Heading>
            <Text>
              <strong>
                <bdi dir="ltr">{price}</bdi>
              </strong>{" "}
              {w.perMonth}
            </Text>
            <Text size="small" tone="muted">
              {w.capacity.replace("{n}", String(members))}
            </Text>
          </div>
          {name === props.current ? (
            <span className="plan-current">
              <CheckIcon />
              {w.current}
            </span>
          ) : (
            <Button
              variant="quiet"
              onClick={(event) => {
                event.currentTarget.closest("li")?.focus({ preventScroll: true });
                props.choose(name);
              }}
            >
              {w.pick}
              <Hidden>{" " + name}</Hidden>
            </Button>
          )}
        </Card>
      ))}
    </ul>
  );
}

export function VariantC(props: Choice) {
  const w = words[useLanguage()];
  const t = useWords();
  useEffect(() => {
    // When returning from another layout, the current column can be off screen.
    const region = document.querySelector(".plan-prototype .ink-table-scroll")!;
    const column = region.querySelector("th[data-marked]")!.getBoundingClientRect();
    const bounds = region.getBoundingClientRect();
    if (column.x < bounds.x || column.x + column.width > bounds.x + bounds.width)
      region.scrollBy(column.x - bounds.x + (column.width - bounds.width) / 2, 0);
  }, [props.current, w]);
  const marked = (name: string) => (name === props.current ? "" : undefined);
  return (
    <Table aria-label={w.compare}>
      <thead>
        <tr>
          <th scope="col">{t("Plan")}</th>
          {plans.map(({ name }) => (
            <th
              key={name}
              scope="col"
              aria-current={name === props.current}
              data-marked={marked(name)}
            >
              <bdi>{name}</bdi> {name === props.current && <Badge>{w.current}</Badge>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">{w.monthly}</th>
          {plans.map(({ name, price }) => (
            <td key={name} data-marked={marked(name)}>
              <bdi dir="ltr">{price}</bdi>
            </td>
          ))}
        </tr>
        <tr>
          <th scope="row">{w.limit}</th>
          {plans.map(({ name, members }) => (
            <td key={name} data-marked={marked(name)}>
              {members}
            </td>
          ))}
        </tr>
        <tr>
          <th scope="row">
            <Hidden>{w.choose}</Hidden>
          </th>
          {plans.map(({ name }) => (
            <td key={name} data-marked={marked(name)}>
              <PlanAction name={name} {...props} />
            </td>
          ))}
        </tr>
      </tbody>
    </Table>
  );
}

function InvoiceEmail({ locked }: { locked: boolean }) {
  const t = useWords();
  const w = words[useLanguage()];
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <section id="invoice" tabIndex={-1} aria-label={w.contact}>
      {saved ? (
        <Card>
          <Stack align="start">
            <Heading level={2}>{w.contact}</Heading>
            <Text role="status">
              {w.saved} · <bdi>{email}</bdi>
            </Text>
            <Button variant="quiet" onClick={() => setSaved(false)}>
              {w.edit}
            </Button>
          </Stack>
        </Card>
      ) : (
        <EmptyState
          title={w.empty}
          action={
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSaved(true);
              }}
            >
              <fieldset className="ink-field" disabled={locked}>
                <Stack gap={3}>
                  <Field label={t("Email address")}>
                    <Input
                      type="email"
                      autoComplete="off"
                      dir="ltr"
                      placeholder="garden@example.org"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>
                  <Button type="submit">{w.add}</Button>
                </Stack>
              </fieldset>
            </form>
          }
        >
          {w.help}
        </EmptyState>
      )}
    </section>
  );
}

export function CurrentPlanPrototype() {
  const t = useWords();
  useTitle("Plan and billing");
  const language = useLanguage();
  const w = words[language];
  const [query, setQuery] = useState(() => new URLSearchParams(location.search));
  const key = query.get("variant");
  const variant: Variant = key === "A" || key === "C" ? key : "B";
  const Layout = { A: VariantA, B: VariantB, C: VariantC }[variant];
  const current = plans.find((p) => p.name === query.get("plan")) ?? plans[1]!;
  const dark = query.get("theme") === "dark";
  const locked = query.has("locked");
  const reveal = query.has("reveal");
  useEffect(() => {
    document.documentElement.dataset.inkAppearance = dark ? "dark" : "light";
    // Only this page is in the offline file.
    for (const link of document.querySelectorAll<HTMLAnchorElement>(".ink-top-navigation a"))
      link.inert = true;
  }, [dark]);

  function change(name: string, value: string) {
    const next = new URLSearchParams(query);
    if (value) next.set(name, value);
    else next.delete(name);
    if (window === window.top) history.replaceState(null, "", "?" + next);
    if (name === "lang") pick(value as Language);
    setQuery(next);
  }

  return (
    <Stack gap={6} className="plan-prototype" data-variant={variant} data-reveal={reveal}>
      <Stack gap={2}>
        <Stack direction="row" justify="between">
          <Heading level={1}>{t("Plan and billing")}</Heading>
          <Chip render={<a href="#invoice" />}>{w.contact}</Chip>
        </Stack>
        <Text tone="muted">{w.note}</Text>
      </Stack>
      <div className="plan-layout">
        <Stack>
          <Heading level={2}>{w.compare}</Heading>
          <Layout current={current.name} choose={(plan) => change("plan", plan)} query={query} />
          <Text role="status" data-visually-hidden={variant === "B" ? "" : undefined}>
            {w.current} · <bdi>{current.name}</bdi> · {w.monthly}{" "}
            <bdi dir="ltr">{current.price}</bdi>
          </Text>
        </Stack>
        <InvoiceEmail locked={locked} />
      </div>
      <PrototypeSwitcher {...{ variant, change, language, dark, locked, reveal }} />
    </Stack>
  );
}
