// Throwaway on beds.html?variant=A, B or C. Can a guide and a short track share one list?
import { Badge, Button, Card, Heading, Stack, Text } from "@ezolu/inkframe-react";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from "@ezolu/inkframe-react/icons";
import { useEffect, useState, type ReactNode } from "react";
import { useLanguage } from "./language.ts";
import "./steps-prototype.css";

const words = {
  en: {
    bed: "Bed 12",
    crop: "Sugar snap peas",
    season: "Crop stage",
    stages: ["Planned", "Growing", "Harvested"],
    guide: "Put up a trellis",
    done: "Done",
    current: "Current",
    later: "Upcoming",
    step: (n: string) => `Step ${n} of 3`,
    count: (n: string) => `${n} of 3 done`,
    finish: "The trellis is ready",
    reset: "Start again",
    tasks: [
      ["Mark the row", "Stretch a string between the two ends of the row.", "Row marked"],
      [
        "Set the stakes",
        "Push a stake 30 cm into the ground at each end. Keep both stakes upright.",
        "Stakes in place",
      ],
      [
        "Tie on the netting",
        "Tie the top corners first, then secure the bottom edge just above the soil.",
        "Netting tied",
      ],
    ],
  },
  ar: {
    bed: "الحوض ١٢",
    crop: "البازلاء السكرية",
    season: "مرحلة المحصول",
    stages: ["التخطيط", "النمو", "الحصاد"],
    guide: "تركيب تعريشة",
    done: "مكتملة",
    current: "الحالية",
    later: "لاحقة",
    step: (n: string) => `الخطوة ${n} من ٣`,
    count: (n: string) => `اكتملت ${n} من ٣`,
    finish: "التعريشة جاهزة",
    reset: "البدء من جديد",
    tasks: [
      ["تحديد الصف", "شدّ خيطًا بين طرفي الصف.", "تم تحديد الصف"],
      [
        "تثبيت الأوتاد",
        "اغرس وتدًا بعمق ٣٠ سم عند كل طرف من الصف. تأكد من أن الوتدين مستقيمان.",
        "تم تثبيت الأوتاد",
      ],
      [
        "ربط الشبكة",
        "اربط الزاويتين العلويتين أولًا، ثم ثبّت الحافة السفلية فوق التراب بقليل.",
        "تم ربط الشبكة",
      ],
    ],
  },
  ur: {
    bed: "کیاری ۱۲",
    crop: "میٹھے مٹر",
    season: "فصل کا مرحلہ",
    stages: ["منصوبہ بندی", "نشوونما", "کٹائی"],
    guide: "بیل کے لیے جالی لگائیں",
    done: "مکمل",
    current: "موجودہ",
    later: "آنے والا",
    step: (n: string) => `۳ میں سے مرحلہ ${n}`,
    count: (n: string) => `۳ میں سے ${n} مکمل`,
    finish: "جالی تیار ہے",
    reset: "دوبارہ شروع کریں",
    tasks: [
      ["قطار کا نشان لگائیں", "قطار کے دونوں سروں کے درمیان ڈوری تانیں۔", "نشان لگا دیا"],
      [
        "کھونٹے گاڑیں",
        "دونوں سروں پر ایک ایک کھونٹا ۳۰ سینٹی میٹر گہرا گاڑیں۔ دونوں کھونٹے سیدھے رکھیں۔",
        "کھونٹے گاڑ دیے",
      ],
      [
        "جالی باندھیں",
        "پہلے اوپر کے دونوں کونے باندھیں اور پھر نچلا کنارا مٹی سے ذرا اوپر باندھ دیں۔",
        "جالی باندھ دی",
      ],
    ],
  },
} as const;

const names = { A: "Connected", B: "Columns", C: "Foldouts" };
type Variant = keyof typeof names;
type Row = { marker: ReactNode; title: ReactNode; body: ReactNode; state: string };

function VariantA({ marker, title, body }: Row) {
  return (
    <>
      {marker}
      <Stack gap={1}>
        <Heading level={3} tabIndex={-1}>
          {title}
        </Heading>
        {body}
      </Stack>
    </>
  );
}

function VariantB({ marker, title, body }: Row) {
  return (
    <Card>
      <Stack gap={3}>
        {marker}
        <Heading level={3} tabIndex={-1}>
          {title}
        </Heading>
        {body}
      </Stack>
    </Card>
  );
}

function VariantC({ marker, title, body, state }: Row) {
  return (
    <details open={state === "current"}>
      <summary>
        {marker}
        <span>{title}</span>
        <ChevronDownIcon />
      </summary>
      {body}
    </details>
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
          aria-label="Crop stage"
          value={query.get("stage") ?? "1"}
          onChange={(e) => change("stage", e.target.value)}
        >
          {words.en.stages.map((stage, i) => (
            <option key={stage} value={i}>
              {stage}
            </option>
          ))}
        </select>
        <select
          aria-label="Guide progress"
          value={query.get("done") ?? "1"}
          onChange={(e) => change("done", e.target.value)}
        >
          {[0, 1, 2, 3].map((n) => (
            <option key={n} value={n}>
              {n} of 3 done
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
}

export function StepsPrototype() {
  const [url, setUrl] = useState(() => new URL(location.href));
  const query = url.searchParams;
  const key = query.get("variant");
  const variant = key === "B" || key === "C" ? key : "A";
  const GuideRow = { A: VariantA, B: VariantB, C: VariantC }[variant];
  const lang = useLanguage();
  const t = words[lang];
  const number = (value: number) =>
    new Intl.NumberFormat({ en: "en", ar: "ar-EG", ur: "ur-u-nu-arabext" }[lang]).format(value);
  const done = Number(query.get("done") ?? 1);
  const stage = Number(query.get("stage") ?? 1);
  useEffect(() => {
    document.documentElement.dataset.inkAppearance =
      query.get("theme") === "dark" ? "dark" : "light";
    document.title = t.bed + " · " + t.guide;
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

  function advance() {
    change("done", String((done + 1) % 4));
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(".step-guide [aria-current] :is(h3,summary), #complete")
        ?.focus(),
    );
  }

  function list(track: boolean) {
    const labels = track ? t.stages : t.tasks.map(([title]) => title);
    const position = track ? stage : done;
    return (
      <ol
        role="list"
        aria-label={track ? t.season : t.guide}
        className={track ? "step-track" : "step-guide"}
      >
        {labels.map((label, index) => {
          const state = index < position ? "done" : index === position ? "current" : "later";
          const digit = number(index + 1);
          const marker = (
            <span aria-hidden="true" className="step-marker">
              {state === "done" ? <CheckIcon size="compact" /> : digit}
            </span>
          );
          const title = (
            <>
              <span className="sr-only">
                {t.step(digit)}, {t[state]}.{" "}
              </span>
              {label}
              {!track && state === "current" && <Badge aria-hidden="true">{t.current}</Badge>}
            </>
          );
          const task = t.tasks[index]!;
          return (
            <li
              key={label}
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
            >
              {track ? (
                <>
                  {variant === "C" && index > 0 && <ChevronRightIcon size="compact" />}
                  {marker}
                  <span>{title}</span>
                </>
              ) : (
                <GuideRow
                  marker={marker}
                  title={title}
                  state={state}
                  body={
                    <Stack gap={3} align="start">
                      <Text tone={state === "current" ? undefined : "muted"}>{task[1]}</Text>
                      {state === "current" && <Button onClick={advance}>{task[2]}</Button>}
                    </Stack>
                  }
                />
              )}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <Stack gap={6} className="steps-prototype" data-variant={variant}>
      <header>
        <Stack gap={1}>
          <Heading level={1}>{t.bed}</Heading>
          <Text tone="muted">{t.crop}</Text>
        </Stack>
        {list(true)}
      </header>
      <section>
        <Stack gap={6}>
          <Stack direction="row" justify="between" gap={2}>
            <Heading level={2}>{t.guide}</Heading>
            <Text tone="muted">{t.count(number(done))}</Text>
          </Stack>
          {list(false)}
          {done === 3 && (
            <Stack direction="row" justify="between">
              <Heading level={3} tabIndex={-1} id="complete">
                {t.finish}
              </Heading>
              <Button variant="quiet" onClick={advance}>
                {t.reset}
              </Button>
            </Stack>
          )}
        </Stack>
      </section>
      <PrototypeSwitcher variant={variant} change={change} />
    </Stack>
  );
}
