// Throwaway on beds.html?variant=A, B or C. Can one series work at dashboard and row size?
import { Button, Card, Heading, SegmentedControl, Stack, Text } from "@ezolu/inkframe-react";
import { DropletsIcon, TableIcon } from "@ezolu/inkframe-react/icons";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLanguage } from "./language.ts";
import "./bar-chart-prototype.css";

const names = { A: "Overview", B: "Bed rows", C: "Ledger" };
type Variant = keyof typeof names;
const words = {
  en: {
    heading: "Water use",
    range: "Period",
    days: "30 days",
    hours: "24 hours",
    beds: ["Bed 12", "Bed 13", "Bed 14"],
    plants: ["Sugar snap peas", "Cherry tomatoes", "Courgettes"],
    daily: "Daily readings",
    hourly: "Hourly readings",
    total: "Total",
    peak: "Peak",
    date: "Date",
    hour: "Hour",
    unit: "L",
    litres: "Litres",
    show: "Show table",
    hide: "Hide table",
    empty: "No readings yet",
    zero: "All readings are zero",
    hint: "Point to a bar or focus the chart and use the arrow keys.",
  },
  ar: {
    heading: "استهلاك المياه",
    range: "الفترة",
    days: "٣٠ يومًا",
    hours: "٢٤ ساعة",
    beds: ["الحوض ١٢", "الحوض ١٣", "الحوض ١٤"],
    plants: ["بازلاء سكرية", "طماطم كرزية", "كوسا"],
    daily: "القراءات اليومية",
    hourly: "القراءات بالساعة",
    total: "المجموع",
    peak: "الذروة",
    date: "التاريخ",
    hour: "الساعة",
    unit: "لتر",
    litres: "لترات",
    show: "عرض الجدول",
    hide: "إخفاء الجدول",
    empty: "لا توجد قراءات بعد",
    zero: "كل القراءات صفر",
    hint: "أشر إلى عمود أو ركّز على الرسم واستخدم مفاتيح الأسهم.",
  },
  ur: {
    heading: "پانی کا استعمال",
    range: "مدت",
    days: "۳۰ دن",
    hours: "۲۴ گھنٹے",
    beds: ["کیاری ۱۲", "کیاری ۱۳", "کیاری ۱۴"],
    plants: ["میٹھے مٹر", "چیری ٹماٹر", "توری"],
    daily: "روزانہ کی پیمائش",
    hourly: "ہر گھنٹے کی پیمائش",
    total: "کل",
    peak: "سب سے زیادہ",
    date: "تاریخ",
    hour: "وقت",
    unit: "لیٹر",
    litres: "لیٹر",
    show: "جدول دکھائیں",
    hide: "جدول چھپائیں",
    empty: "ابھی کوئی پیمائش نہیں ہوئی",
    zero: "تمام پیمائشیں صفر ہیں",
    hint: "کسی ستون کی طرف اشارہ کریں یا چارٹ پر فوکس کر کے تیر والی کلیدیں استعمال کریں۔",
  },
};
const daily = [
  12, 18, 16, 23, 26, 20, 8, 0, 14, 21, 25, 32, 29, 24, 14, 19, 22, 17, 28, 34, 40, 31, 26, 12, 9,
  16, 22, 30, 27, 20,
];
const hourly = [0, 0, 0, 0, 0, 1, 3, 7, 8, 4, 2, 0, 0, 0, 1, 2, 4, 6, 5, 2, 1, 0, 0, 0];

type Drawing = {
  bed: ReactNode;
  total: ReactNode;
  plot: ReactNode;
  reading: ReactNode;
  toggle: ReactNode;
  table: ReactNode;
};

function VariantA({ bed, total, plot, reading, toggle, table }: Drawing) {
  return (
    <Card>
      <Stack gap={6}>
        <div className="chart-line">
          {bed}
          {toggle}
        </div>
        <div className="chart-line">
          {total}
          {reading}
        </div>
        {plot}
        {table}
      </Stack>
    </Card>
  );
}

function VariantB({ bed, total, plot, reading, toggle, table }: Drawing) {
  return (
    <section className="bed-row">
      {bed}
      {plot}
      <div>
        {total}
        {reading}
      </div>
      {toggle}
      {table}
    </section>
  );
}

function VariantC({ bed, total, plot, reading, table }: Drawing) {
  return (
    <div className="ledger">
      <Stack gap={6}>
        <div className="chart-line">
          {bed}
          {total}
        </div>
        {plot}
        {reading}
      </Stack>
      {table}
    </div>
  );
}

function WaterUse({
  variant,
  hours,
  sample,
  index,
}: {
  variant: Variant;
  hours: boolean;
  sample: string;
  index: number;
}) {
  const lang = useLanguage();
  const t = words[lang];
  const locale = { en: "en-GB", ar: "ar-EG", ur: "ur-u-nu-arabext" }[lang];
  const number = new Intl.NumberFormat(locale);
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const label = (i: number) =>
    hours
      ? new Date(2026, 5, 30, i).toLocaleTimeString(locale, {
          hourCycle: "h23",
          hour: "2-digit",
          minute: "2-digit",
        })
      : date.format(new Date(2026, 5, i + 1));
  const source = hours ? hourly : daily;
  const values = source.map((v, i) => {
    if (sample === "zero") return 0;
    if (!index) return v;
    return Math.round(source[(i * (index + 1) + 3) % source.length]! * (index === 1 ? 0.8 : 0.6));
  });
  const max = Math.max(...values);
  const ceiling = hours ? 8 : 40;
  const [selected, select] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const table = useRef<HTMLDivElement>(null);
  const visible = open || variant === "C";
  const current = selected ?? values.indexOf(max);
  const name = t.beds[index] + " · " + (hours ? t.hourly : t.daily);
  const id = "readings-" + index;
  const amount = (v: number) => number.format(v) + " " + t.unit;
  const reading = label(current) + " · " + amount(values[current]!);
  useEffect(() => {
    const box = table.current;
    const row = box?.querySelector<HTMLElement>("[aria-current]");
    if (visible && box && row)
      box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.clientHeight / 2;
  }, [visible, current]);

  const bed = (
    <div className="bed-name">
      <span>
        <DropletsIcon size="comfortable" />
      </span>
      <div>
        <Heading level={2}>{t.beds[index]}</Heading>
        <Text tone="muted" size="small">
          {t.plants[index]}
        </Text>
      </div>
    </div>
  );
  if (sample === "empty")
    return (
      <Card>
        {bed}
        <p className="chart-empty">{t.empty}</p>
      </Card>
    );

  const Layout = { A: VariantA, B: VariantB, C: VariantC }[variant];
  return (
    <Layout
      bed={bed}
      total={
        <div className="volume">
          <span>{t.total}</span>
          <strong>{amount(values.reduce((a, b) => a + b, 0))}</strong>
        </div>
      }
      reading={
        <div className="chart-reading" aria-hidden="true">
          {selected === null && (max === 0 ? t.zero : t.peak + " · ")}
          {(selected !== null || max > 0) && <bdi>{reading}</bdi>}
        </div>
      }
      plot={
        <div className="plot">
          {variant === "A" && (
            <div className="scale" aria-hidden="true">
              {[4, 3, 2, 1, 0].map((n) => (
                <span key={n}>{number.format((ceiling * n) / 4)}</span>
              ))}
            </div>
          )}
          <div
            className="columns"
            style={{ "--count": values.length } as CSSProperties}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const rect = e.currentTarget.getBoundingClientRect();
              const fraction = (e.clientX - rect.x) / rect.width;
              select(
                Math.min(
                  values.length - 1,
                  Math.max(
                    0,
                    Math.floor((lang === "en" ? fraction : 1 - fraction) * values.length),
                  ),
                ),
              );
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse" && !e.currentTarget.matches(":focus-within"))
                select(null);
            }}
          >
            {values.map((value, i) => (
              <span
                aria-hidden="true"
                key={i}
                data-current={current === i && (max > 0 || selected !== null)}
              >
                <i style={{ height: (value / ceiling) * 100 + "%" }} />
              </span>
            ))}
            <input
              type="range"
              aria-label={name}
              aria-valuetext={reading}
              min={0}
              max={values.length - 1}
              value={current}
              onChange={(e) => select(e.target.valueAsNumber)}
              onFocus={() => select(current)}

              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  select(null);
                  e.currentTarget.blur();
                }
              }}
            />
          </div>
          <div className="ends" aria-hidden="true">
            <bdi>{label(0)}</bdi>
            <bdi>{label(values.length - 1)}</bdi>
          </div>
        </div>
      }
      toggle={
        <Button
          variant="quiet"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <TableIcon />
          <span>{open ? t.hide : t.show}</span>
        </Button>
      }
      table={
        <div
          className={visible ? "ink-table-scroll readings" : "sr-only"}
          ref={table}
          id={id}
          tabIndex={visible ? 0 : undefined}
          role="group"
          aria-label={name}
        >
          <table className="ink-table" data-density="compact">
            <caption className="sr-only">{name}</caption>
            <thead>
              <tr>
                <th scope="col">{hours ? t.hour : t.date}</th>
                <th scope="col" data-numeric>
                  {t.litres}
                </th>
              </tr>
            </thead>
            <tbody>
              {values.map((value, i) => (
                <tr
                  key={i}
                  aria-current={
                    current === i && (max > 0 || selected !== null) ? "true" : undefined
                  }
                >
                  <th scope="row">
                    <bdi>{label(i)}</bdi>
                  </th>
                  <td data-numeric>{number.format(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    />
  );
}

function PrototypeSwitcher({
  variant,
  change,
}: {
  variant: Variant;
  change: (key: string, value: string) => void;
}) {
  const query = new URLSearchParams(location.search);
  function move(step: number) {
    const keys = Object.keys(names);
    change("variant", keys[(keys.indexOf(variant) + step + keys.length) % keys.length]!);
  }
  useEffect(() => {
    function cycle(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("input,textarea,select,[contenteditable],nav")
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", cycle);
    return () => window.removeEventListener("keydown", cycle);
  });
  return (
    <aside className="prototype-controls" lang="en" dir="ltr" aria-label="Prototype controls">
      <div>
        <button aria-label="Previous variant" onClick={() => move(-1)}>
          ←
        </button>
        <span aria-live="polite">
          <small>Prototype</small>
          {variant} · {names[variant]}
        </span>
        <button aria-label="Next variant" onClick={() => move(1)}>
          →
        </button>
        <select
          aria-label="Appearance"
          value={query.get("theme") ?? "light"}
          onChange={(e) => change("theme", e.target.value)}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
      <div>
        <select
          aria-label="Language and direction"
          value={useLanguage()}
          onChange={(e) => change("lang", e.target.value)}
        >
          <option value="en">EN · LTR</option>
          <option value="ar">AR · RTL</option>
          <option value="ur">UR · RTL</option>
        </select>
        <select
          aria-label="Sample"
          value={query.get("sample") ?? "data"}
          onChange={(e) => change("sample", e.target.value)}
        >
          <option value="data">Readings</option>
          <option value="zero">All zero</option>
          <option value="empty">No data</option>
        </select>
      </div>
    </aside>
  );
}

export function BarChartPrototype() {
  const [url, setUrl] = useState(() => new URL(location.href));
  const query = url.searchParams;
  const key = query.get("variant");
  const variant = key === "B" || key === "C" ? key : "A";
  const lang = useLanguage();
  const t = words[lang];
  const dates = new Intl.DateTimeFormat({ en: "en-GB", ar: "ar-EG", ur: "ur-u-nu-arabext" }[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hours = query.get("period") === "hours";
  const sample = query.get("sample") ?? "data";
  useEffect(() => {
    document.documentElement.dataset.inkAppearance =
      query.get("theme") === "dark" ? "dark" : "light";
    document.title = t.heading + " · Tansy Lane";
    for (const link of document.querySelectorAll<HTMLAnchorElement>(".ink-top-navigation a"))
      link.inert = true;
  }, [query, t]);

  function change(key: string, value: string) {
    const next = new URL(url);
    next.searchParams.set(key, value);
    if (key === "lang") {
      location.replace(next);
      return;
    }
    history.replaceState(null, "", next);
    setUrl(next);
  }
  return (
    <Stack gap={6} className="chart-prototype" data-layout={variant}>
      <header className="chart-line">
        <Stack gap={1}>
          <Heading level={1}>{t.heading}</Heading>
          <Text tone="muted">
            {hours ? t.hourly : t.daily} ·{" "}
            <bdi>{dates.formatRange(new Date(2026, 5, hours ? 30 : 1), new Date(2026, 5, 30))}</bdi>
          </Text>
        </Stack>
        <SegmentedControl
          name="period"
          aria-label={t.range}
          options={[
            { value: "hours", label: t.hours },
            { value: "days", label: t.days },
          ]}
          value={hours ? "hours" : "days"}
          onValueChange={(value) => change("period", value)}
        />
      </header>
      {(variant === "B" ? [0, 1, 2] : [0]).map((index) => (
        <WaterUse
          key={[variant, hours, sample, index].join("-")}
          variant={variant}
          hours={hours}
          sample={sample}
          index={index}
        />
      ))}
      {sample !== "empty" && (
        <Text tone="muted" size="small">
          {t.hint}
        </Text>
      )}
      <PrototypeSwitcher variant={variant} change={change} />
    </Stack>
  );
}
