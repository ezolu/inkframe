// Throwaway: which trigger works both in a card and as the card? Compare three
// summaries on the settings page with ?variant=A, B or C. The fields stay put.
import { Card, Checkbox, Field, Input, Stack, Switch } from "@ezolu/inkframe-react";
import { ChevronDownIcon, ChevronRightIcon } from "@ezolu/inkframe-react/icons";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import account from "../app/account.json" with { type: "json" };
import { useLanguage, useWords } from "./language.ts";
import "./disclosure-prototype.css";

const names = { A: "Leading arrow", B: "Preview row", C: "Show / hide" };
type Variant = keyof typeof names;

function initial(): Variant {
  const key = new URLSearchParams(location.search).get("variant");
  return key === "B" || key === "C" ? key : "A";
}

function PrototypeSwitcher({
  variant,
  choose,
}: {
  variant: Variant;
  choose: (key: Variant) => void;
}) {
  function move(step: number) {
    const keys = Object.keys(names) as Variant[];
    const key = keys[(keys.indexOf(variant) + step + keys.length) % keys.length]!;
    const url = new URL(location.href);
    url.searchParams.set("variant", key);
    history.replaceState(null, "", url);
    choose(key);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable], [role=radiogroup]")
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // The offline drawing contains just this page. Leave its surroundings in view.
  useEffect(() => {
    for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href$=".html"]')) {
      link.inert = true;
    }
  }, []);

  return createPortal(
    <div className="prototype-switcher" dir="ltr" lang="en">
      <button type="button" aria-label="Previous variant" onClick={() => move(-1)}>
        ←
      </button>
      <span aria-live="polite">
        <small>Disclosure prototype</small>
        {variant} · {names[variant]}
      </span>
      <button type="button" aria-label="Next variant" onClick={() => move(1)}>
        →
      </button>
    </div>,
    document.body,
  );
}

function VariantA({ label }: { label: string }) {
  return (
    <summary>
      <ChevronRightIcon size="comfortable" />
      <span>{label}</span>
    </summary>
  );
}

function VariantB({ label, preview }: { label: string; preview: string }) {
  return (
    <summary>
      <span>
        {label}
        <small>
          <bdi>{preview}</bdi>
        </small>
      </span>
      <ChevronDownIcon size="comfortable" />
    </summary>
  );
}

function VariantC({ label }: { label: string }) {
  const language = useLanguage();
  const [show, hide] = { en: ["Show", "Hide"], ar: ["عرض", "إخفاء"], ur: ["دکھائیں", "چھپائیں"] }[
    language
  ];
  return (
    <summary>
      <span>{label}</span>
      <span className="prototype-action" aria-hidden="true">
        <span>{show}</span>
        <span>{hide}</span>
        <ChevronDownIcon />
      </span>
    </summary>
  );
}

export function DisclosurePrototype() {
  const [variant, choose] = useState(initial);
  const Summary = { A: VariantA, B: VariantB, C: VariantC }[variant];
  const t = useWords();
  const copy = {
    en: [
      "What to include",
      "Watering reminders",
      "Upcoming work days",
      "Reply address",
      "No topics selected",
      "Use my usual address",
    ],
    ar: [
      "محتوى الرسالة",
      "تذكيرات الري",
      "أيام العمل القادمة",
      "عنوان الرد",
      "لم يتم اختيار أي موضوع",
      "استخدام عنواني المعتاد",
    ],
    ur: [
      "ای میل میں کیا شامل ہو",
      "پانی دینے کی یاد دہانیاں",
      "کام کے آنے والے دن",
      "جواب کا پتہ",
      "کوئی موضوع منتخب نہیں",
      "میرا معمول کا پتہ استعمال کریں",
    ],
  } as const;
  const [topics, water, days, reply, empty, usual] = copy[useLanguage()];
  const [watering, setWatering] = useState(true);
  const [work, setWork] = useState(false);
  const [email, setEmail] = useState(account.email);
  const selected = [watering && water, work && days].filter(Boolean).join(" · ");

  return (
    <Stack className="disclosure-prototype" data-variant={variant}>
      <Card>
        <Stack gap={3}>
          <Field
            label={t("Weekly summary")}
            help={t("An email on Mondays with what needs doing in your beds")}
          >
            <Switch name="summary" defaultChecked />
          </Field>
          <details open>
            <Summary label={topics} preview={selected || empty} />
            <Stack gap={6} className="prototype-body">
              <Field label={water}>
                <Checkbox name="watering" checked={watering} onCheckedChange={setWatering} />
              </Field>
              <Field label={days}>
                <Checkbox name="work" checked={work} onCheckedChange={setWork} />
              </Field>
            </Stack>
          </details>
        </Stack>
      </Card>
      <details className="ink-card">
        <Summary label={reply} preview={email || usual} />
        <div className="prototype-body">
          <Field label={t("Email address")}>
            <Input
              name="reply"
              dir="ltr"
              value={email}
              placeholder={account.email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              size="comfortable"
            />
          </Field>
        </div>
      </details>
      <PrototypeSwitcher variant={variant} choose={choose} />
    </Stack>
  );
}
