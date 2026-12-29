// Throwaway: how should one bed link to its other pages? Try ?variant=A, B or C on beds.html.
import { Card, Heading, Stack, Text } from "@ezolu/inkframe-react";
import {
  ChevronRightIcon,
  DropletsIcon,
  LayoutGridIcon,
  ListChecksIcon,
  NotebookPenIcon,
  SproutIcon,
  UsersIcon,
} from "@ezolu/inkframe-react/icons";
import { useEffect, useState, type ReactNode } from "react";
import { useLanguage } from "./language.ts";
import "./page-navigation-prototype.css";

const pages = ["overview", "planting", "watering", "notes", "tasks", "people"];
const icons = [
  LayoutGridIcon,
  SproutIcon,
  DropletsIcon,
  NotebookPenIcon,
  ListChecksIcon,
  UsersIcon,
];
const words = {
  en: {
    bed: "Bed 12",
    location: "North garden · Row 3",
    labels: ["Overview", "Planting", "Watering", "Notes", "Tasks", "Gardeners"],
    long: [
      "About this garden bed",
      "Planting calendar for the year",
      "Watering schedule",
      "Notes from the garden",
      "Jobs for this month",
      "People who tend this bed",
    ],
    rows: [
      ["Size", "4 × 1 metres", "Sunlight", "Full sun from noon", "Soil", "Sandy loam"],
      ["Broad beans", "Sow in March", "Carrots", "Sow in April", "Leeks", "Plant out in June"],
      ["Frequency", "Every other evening", "Amount", "10 litres", "Method", "Water at the roots"],
      [
        "12 June",
        "The far corner stays wet.",
        "6 May",
        "The first carrots are up.",
        "4 April",
        "Added compost.",
      ],
      ["Today", "Tie up the beans", "Thursday", "Thin the carrots", "Saturday", "Check the mulch"],
      ["Maya", "Planting", "Jo", "Watering", "Sam", "Weeding"],
    ],
  },
  ar: {
    bed: "الحوض ١٢",
    location: "الحديقة الشمالية · الصف ٣",
    labels: ["نظرة عامة", "الزراعة", "الري", "ملاحظات", "المهام", "البستانيون"],
    long: [
      "عن هذا الحوض",
      "تقويم الزراعة على مدار السنة",
      "جدول مواعيد الري",
      "ملاحظات من الحديقة",
      "مهام هذا الشهر",
      "من يعتني بهذا الحوض",
    ],
    rows: [
      ["الأبعاد", "٤ × ١ متر", "ضوء الشمس", "شمس مباشرة من الظهر", "التربة", "طميية رملية"],
      ["الفول", "البذر في مارس", "الجزر", "البذر في أبريل", "الكراث", "نقل الشتلات في يونيو"],
      ["التكرار", "مساءً كل يومين", "الكمية", "١٠ لترات", "الطريقة", "الري عند الجذور"],
      [
        "١٢ يونيو",
        "تظل الزاوية البعيدة رطبة.",
        "٦ مايو",
        "ظهرت براعم الجزر.",
        "٤ أبريل",
        "أضفنا السماد.",
      ],
      ["اليوم", "ربط سيقان الفول", "الخميس", "تخفيف شتلات الجزر", "السبت", "فحص غطاء التربة"],
      ["مايا", "الزراعة", "جو", "الري", "سام", "إزالة الأعشاب"],
    ],
  },
  ur: {
    bed: "کیاری ۱۲",
    location: "شمالی باغ · قطار ۳",
    labels: ["جائزہ", "کاشت", "آبپاشی", "نوٹس", "کام", "مالی"],
    long: [
      "اس کیاری کا تعارف",
      "پورے سال کی کاشت کا کیلنڈر",
      "پانی دینے کے اوقات",
      "باغ کے بارے میں نوٹس",
      "اس مہینے کے کام",
      "کیاری کی دیکھ بھال کرنے والے",
    ],
    rows: [
      ["پیمائش", "۴ × ۱ میٹر", "دھوپ", "دوپہر سے پوری دھوپ", "مٹی", "ریتلی میرا"],
      ["باقلا", "مارچ میں بوئیں", "گاجر", "اپریل میں بوئیں", "گندنا", "جون میں پنیری لگائیں"],
      ["وقفہ", "ہر دوسری شام", "مقدار", "۱۰ لیٹر", "طریقہ", "جڑوں میں پانی دیں"],
      [
        "۱۲ جون",
        "دور والا کونا گیلا رہتا ہے۔",
        "۶ مئی",
        "گاجریں اگنے لگی ہیں۔",
        "۴ اپریل",
        "کھاد ڈالی۔",
      ],
      [
        "آج",
        "باقلا کو سہارا دیں",
        "جمعرات",
        "گاجروں کا فاصلہ بڑھائیں",
        "ہفتہ",
        "زمین کی تہہ دیکھیں",
      ],
      ["مایا", "کاشت", "جو", "آبپاشی", "سام", "گوڈی"],
    ],
  },
};

const names = { A: "Underline", B: "Tiles", C: "Side index" };
type Variant = keyof typeof names;
type Layout = { links: ReactNode; content: ReactNode };

function VariantA({ links, content }: Layout) {
  return (
    <Stack gap={6} className="underlined">
      {links}
      {content}
    </Stack>
  );
}

function VariantB({ links, content }: Layout) {
  return (
    <Card className="tiles">
      {links}
      {content}
    </Card>
  );
}

function VariantC({ links, content }: Layout) {
  return (
    <div className="side-index">
      {links}
      {content}
    </div>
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
          aria-label="Appearance"
          value={query.get("theme") ?? "light"}
          onChange={(e) => change("theme", e.target.value)}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
        <select
          aria-label="Link count"
          value={query.get("count") ?? "4"}
          onChange={(e) => change("count", e.target.value)}
        >
          {[2, 3, 4, 5, 6].map((n) => (
            <option value={n} key={n}>
              {n} links
            </option>
          ))}
        </select>
      </div>
      <div>
        <label>
          <input
            type="checkbox"
            checked={query.get("icons") !== "off"}
            onChange={(e) => change("icons", e.target.checked ? "on" : "off")}
          />{" "}
          Icons
        </label>
        <label>
          <input
            type="checkbox"
            checked={query.get("long") === "on"}
            onChange={(e) => change("long", e.target.checked ? "on" : "off")}
          />{" "}
          Long labels
        </label>
      </div>
    </aside>
  );
}

export function PageNavigationPrototype() {
  const [url, setUrl] = useState(() => new URL(location.href));
  const query = url.searchParams;
  const key = query.get("variant");
  const variant = key === "B" || key === "C" ? key : "A";
  const Layout = { A: VariantA, B: VariantB, C: VariantC }[variant];
  const count = Number(query.get("count") ?? 4);
  const t = words[useLanguage()];
  const labels = query.get("long") === "on" ? t.long : t.labels;
  const requested = pages.slice(0, count).indexOf(query.get("page") ?? "planting");
  const current = requested < 0 ? 1 : requested;
  const rows = t.rows[current]!;
  useEffect(() => {
    document.documentElement.dataset.inkAppearance =
      query.get("theme") === "dark" ? "dark" : "light";
    document.title = labels[current] + " · " + t.bed;
    // Only the bed's pages are included in the offline drawing.
    for (const link of document.querySelectorAll<HTMLAnchorElement>(".ink-top-navigation a"))
      link.inert = true;
  }, [query, labels, current, t]);

  function change(key: string, value: string) {
    const next = new URL(url);
    next.searchParams.set(key, value);
    if (key === "count" && current >= Number(value)) next.searchParams.set("page", "planting");
    if (key === "lang") {
      location.replace(next);
      return;
    }
    history.replaceState(null, "", next);
    setUrl(next);
  }
  const links = (
    <nav aria-label={t.bed}>
      <ul>
        {pages.slice(0, count).map((page, index) => {
          const Icon = icons[index]!;
          const target = new URL(url);
          target.searchParams.set("page", page);
          return (
            <li key={page}>
              <a href={target.search} aria-current={index === current ? "page" : undefined}>
                {query.get("icons") !== "off" && (
                  <Icon size={variant === "B" ? "comfortable" : "default"} />
                )}
                <span>{labels[index]}</span>
                {variant === "C" && <ChevronRightIcon size="compact" />}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
  const content = (
    <Stack className="bed-content">
      <Heading level={2}>{labels[current]}</Heading>
      <dl>
        {[0, 2, 4].map((i) => (
          <div key={i}>
            <dt>{rows[i]}</dt>
            <dd>{rows[i + 1]}</dd>
          </div>
        ))}
      </dl>
    </Stack>
  );
  return (
    <Stack gap={6} className="page-navigation-prototype">
      <Stack gap={1}>
        <Heading level={1}>{t.bed}</Heading>
        <Text tone="muted">{t.location}</Text>
      </Stack>
      <Layout links={links} content={content} />
      <PrototypeSwitcher variant={variant} change={change} />
    </Stack>
  );
}
