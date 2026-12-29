// Throwaway: compare individual bubbles, transcript rows and sender cards on beds.html?variant=A|B|C.
import { Avatar, Dialog, IconButton, Input, Select } from "@ezolu/inkframe-react";
import {
  BanIcon,
  CalendarDaysIcon,
  CheckIcon,
  CheckCheckIcon,
  CircleXIcon,
  ClockIcon,
  HeartIcon,
  LockKeyholeIcon,
  Maximize2Icon,
  ReplyIcon,
  SendIcon,
  SproutIcon,
  XIcon,
} from "@ezolu/inkframe-react/icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { pick, type Language, useLanguage } from "./language.ts";
import "./message-bubble-prototype.css";

const names = { A: "Bubbles", B: "Transcript", C: "Cards" };
type Variant = keyof typeof names;
const words = {
  en: {
    title: "Conversations",
    group: "Greenhouse crew",
    direct: "Amina Yusuf",
    vote: "Weekend rota",
    people: ["Amina Yusuf", "Bilal Haddad", "You"],
    sub: ["3 members", "Direct message", "Poll closed"],
    today: "Today",
    ask: "Where should we plant the basil?",
    map: "Here’s the new bed plan.",
    answer: "Bed 4, next to the tomatoes.",
    thanks: "Perfect. I’ll bring the seedlings.",
    last: "I’ll bring the labels.",
    edited: "Edited",
    deleted: "Message deleted",
    retry: "Try again",
    sending: "Sending",
    sent: "Sent",
    failed: "Failed",
    read: "Read",
    phone: "From your phone",
    question: "Can you open the shed tomorrow?",
    yes: "Yes, I have the key.",
    key: "See you at 9!",
    poll: "When should we water the beds?",
    morning: "Morning",
    evening: "Evening",
    result: "Morning it is!",
    locked: "This conversation is closed.",
    reply: "Reply",
    like: "Heart",
    cancel: "Cancel reply",
    draft: "Write a message",
    send: "Send",
    close: "Close",
    file: "Bed plan",
    basil: "Basil",
    tomato: "Tomatoes",
  },
  ar: {
    title: "المحادثات",
    group: "فريق الدفيئة",
    direct: "أمينة يوسف",
    vote: "مناوبة نهاية الأسبوع",
    people: ["أمينة يوسف", "بلال حداد", "أنت"],
    sub: ["٣ أعضاء", "رسالة خاصة", "انتهى التصويت"],
    today: "اليوم",
    ask: "أين نزرع الريحان؟",
    map: "هذه خريطة الأحواض الجديدة.",
    answer: "في الحوض الرابع بجانب الطماطم.",
    thanks: "ممتاز، سأحضر الشتلات.",
    last: "سأحضر البطاقات.",
    edited: "تم التعديل",
    deleted: "حُذفت الرسالة",
    retry: "إعادة المحاولة",
    sending: "جارٍ الإرسال",
    sent: "تم الإرسال",
    failed: "فشل الإرسال",
    read: "تمت القراءة",
    phone: "من هاتفك",
    question: "هل يمكنك فتح المخزن غدًا؟",
    yes: "نعم، المفتاح معي.",
    key: "نلتقي في التاسعة!",
    poll: "متى نسقي الأحواض؟",
    morning: "صباحًا",
    evening: "مساءً",
    result: "إذن في الصباح!",
    locked: "هذه المحادثة مغلقة.",
    reply: "رد",
    like: "قلب",
    cancel: "إلغاء الرد",
    draft: "اكتب رسالة",
    send: "إرسال",
    close: "إغلاق",
    file: "خريطة الأحواض",
    basil: "ريحان",
    tomato: "طماطم",
  },
  ur: {
    title: "گفتگو",
    group: "گرین ہاؤس کی ٹیم",
    direct: "آمنہ یوسف",
    vote: "ہفتے کی چھٹی کی ڈیوٹی",
    people: ["آمنہ یوسف", "بلال حداد", "آپ"],
    sub: ["۳ ارکان", "نجی پیغام", "رائے شماری ختم ہو گئی"],
    today: "آج",
    ask: "تلسی کہاں لگائیں؟",
    map: "یہ کیاریوں کا نیا نقشہ ہے۔",
    answer: "چوتھی کیاری میں، ٹماٹروں کے ساتھ۔",
    thanks: "بہت خوب، میں پنیری لے آؤں گا۔",
    last: "میں نام کی تختیاں لے آؤں گا۔",
    edited: "ترمیم شدہ",
    deleted: "پیغام حذف ہو گیا",
    retry: "دوبارہ کوشش کریں",
    sending: "بھیجا جا رہا ہے",
    sent: "بھیج دیا",
    failed: "نہیں بھیجا جا سکا",
    read: "پڑھ لیا",
    phone: "آپ کے فون سے",
    question: "کیا آپ کل گودام کھول سکتے ہیں؟",
    yes: "جی، چابی میرے پاس ہے۔",
    key: "نو بجے ملتے ہیں!",
    poll: "کیاریوں کو پانی کب دیں؟",
    morning: "صبح",
    evening: "شام",
    result: "تو پھر صبح ہی سہی!",
    locked: "یہ گفتگو بند ہو گئی ہے۔",
    reply: "جواب دیں",
    like: "دل",
    cancel: "جواب منسوخ کریں",
    draft: "پیغام لکھیں",
    send: "بھیجیں",
    close: "بند کریں",
    file: "کیاریوں کا نقشہ",
    basil: "تلسی",
    tomato: "ٹماٹر",
  },
};
type Copy = typeof words.en;
type Message = {
  author: number;
  text: string;
  time: string;
  edited?: boolean;
  file?: boolean;
  quote?: number;
  hearts?: number;
  liked?: boolean;
  phone?: boolean;
  poll?: boolean;
  status?: "sending" | "sent" | "failed" | "read";
};
const me = 2;
function samples(t: Copy): Message[][] {
  return [
    [
      { author: 0, text: t.ask, time: "09:12" },
      { author: 0, text: t.map, time: "09:13", file: true, edited: true },
      { author: me, text: t.answer, time: "09:14", quote: 0, status: "sent", hearts: 2 },
      { author: 1, text: "", time: "09:15" },
      { author: 1, text: t.thanks, time: "09:16" },
      { author: me, text: t.last, time: "09:17", status: "failed" },
    ],
    [
      { author: 0, text: t.question, time: "08:50" },
      { author: me, text: t.yes, time: "08:51", phone: true, status: "read" },
      { author: me, text: t.key, time: "08:52", status: "sending" },
    ],
    [
      { author: 1, text: t.poll, time: "08:15", poll: true },
      { author: 0, text: t.result, time: "08:42", hearts: 1 },
    ],
  ];
}

// The garden supplies the contents of its attachment and poll.
function Plan() {
  return (
    <svg viewBox="0 0 270 96" aria-hidden="true">
      <rect width="270" height="96" fill="#e5e7c7" />
      <path d="M0 48H270M135 0V96" stroke="#fff4d7" strokeWidth="12" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${i % 2 ? 145 : 10} ${i < 2 ? 7 : 55})`}>
          <rect width="115" height="34" rx="6" fill="#b87851" />
          <rect x="3" y="3" width="109" height="28" rx="4" fill="#744b38" />
          {[0, 1, 2, 3, 4].map((j) => (
            <g key={j} transform={`translate(${13 + j * 22} 17) rotate(${j * 55 + i * 32})`}>
              {[0, 90, 180, 270].map((a) => (
                <ellipse
                  key={a}
                  transform={`rotate(${a})`}
                  cy="-5"
                  rx="4.5"
                  ry="6"
                  fill={a < 180 ? "#84b76a" : "#478353"}
                />
              ))}
              <circle r="4" fill={["#ffd06b", "#d9eda2", "#fc8b62", "#bfe876"][i]} />
            </g>
          ))}
          <circle cx="7" cy="7" r="8" fill="#fff9f3" />
          <text x="7" y="10.5" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#30241f">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Attachment({ t }: { t: Copy }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="attachment" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Plan />
        <span>
          <bdi dir="ltr">bed-plan.svg</bdi>
          <Maximize2Icon size="compact" />
        </span>
      </button>
      <Dialog title={t.file} closeLabel={t.close} open={open} onOpenChange={setOpen}>
        <Plan />
        <p>
          3 · {t.tomato} &nbsp; 4 · {t.basil}
        </p>
      </Dialog>
    </>
  );
}

function Body({ m, messages, t }: { m: Message; messages: Message[]; t: Copy }) {
  const source = m.quote === undefined ? undefined : messages[m.quote];
  if (!m.text)
    return (
      <em>
        <BanIcon size="compact" /> {t.deleted}
      </em>
    );
  return (
    <>
      {source && (
        <button
          className="quoted"
          onClick={() => document.getElementById("msg-" + m.quote)?.focus()}
        >
          <strong>{t.people[source.author]}</strong>
          <bdi>{source.text}</bdi>
        </button>
      )}
      <p dir="auto">{m.text}</p>
      {m.file && <Attachment t={t} />}
      {m.poll && (
        <div className="poll">
          <span>{t.morning} · 2</span>
          <progress value={2} max={3} aria-label={t.morning} />
          <span>{t.evening} · 1</span>
          <progress value={1} max={3} aria-label={t.evening} />
        </div>
      )}
    </>
  );
}

const marks = { sending: ClockIcon, sent: CheckIcon, failed: CircleXIcon, read: CheckCheckIcon };
function Details({ m, t, retry }: { m: Message; t: Copy; retry: () => void }) {
  const Mark = m.status && marks[m.status];
  return (
    <div className="details">
      {m.edited && <span>{t.edited}</span>}
      {m.phone && <span>{t.phone}</span>}
      <time dir="ltr">{m.time}</time>
      {Mark && m.status && (
        <span data-status={m.status} role="status">
          <Mark size="compact" /> {t[m.status]}
        </span>
      )}
      {m.status === "failed" && <button onClick={retry}>{t.retry}</button>}
    </div>
  );
}

type Row = {
  id: number;
  author: number;
  name: string;
  body: ReactNode;
  details: ReactNode;
  actions: ReactNode;
};
function VariantA({ rows }: { rows: Row[] }) {
  return (
    <ol className="bubbles">
      {rows.map(({ id, author, name, body, details, actions }) => {
        const first = rows[id - 1]?.author !== author;
        return (
          <li
            key={id}
            id={"msg-" + id}
            tabIndex={-1}
            data-self={author === me}
            data-first={first}
            aria-label={name}
          >
            {first && author !== me && <Avatar decorative name={name} size="compact" />}
            <div className="piece">
              {first && <strong>{name}</strong>}
              <div className="balloon">{body}</div>
              {details}
            </div>
            {actions}
          </li>
        );
      })}
    </ol>
  );
}
function VariantB({ rows }: { rows: Row[] }) {
  return (
    <ol className="transcript">
      {rows.map(({ id, author, name, body, details, actions }) => (
        <li key={id} id={"msg-" + id} tabIndex={-1} data-self={author === me}>
          <strong>{name}</strong>
          <div>{body}</div>
          {details}
          {actions}
        </li>
      ))}
    </ol>
  );
}
function VariantC({ rows }: { rows: Row[] }) {
  const groups: Row[][] = [];
  for (const row of rows) {
    if (groups.at(-1)?.[0]?.author !== row.author) groups.push([]);
    groups.at(-1)!.push(row);
  }
  return (
    <div className="sender-cards">
      {groups.map((group) => {
        const { id, name, author } = group[0]!;
        return (
          <section key={id} data-self={author === me}>
            <header>
              <Avatar decorative name={name} size="compact" />
              <strong>{name}</strong>
            </header>
            <ol>
              {group.map((row) => (
                <li key={row.id} id={"msg-" + row.id} tabIndex={-1}>
                  <div>
                    {row.body}
                    {row.details}
                  </div>
                  {row.actions}
                </li>
              ))}
            </ol>
          </section>
        );
      })}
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
          aria-label="Appearance"
          value={query.get("theme") ?? "light"}
          onChange={(e) => change("theme", e.target.value)}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
        <select
          aria-label="Language and direction"
          title="English (LTR) · العربية (RTL) · اردو (RTL)"
          value={useLanguage()}
          onChange={(e) => change("lang", e.target.value)}
        >
          <option value="en">EN</option>
          <option value="ar">AR</option>
          <option value="ur">UR</option>
        </select>
      </div>
    </aside>
  );
}

const keys = ["group", "direct", "poll"];
export function MessageBubblePrototype() {
  const [url, setUrl] = useState(() => new URL(location.href));
  const query = url.searchParams;
  const key = query.get("variant");
  const variant = key === "B" || key === "C" ? key : "A";
  const thread = Math.max(0, keys.indexOf(query.get("thread") ?? "group"));
  const closed = thread === 2;
  const t = words[useLanguage()];
  const titles = [t.group, t.direct, t.vote];
  const [chats, setChats] = useState(() => samples(t));
  const messages = chats[thread]!;
  const [quote, setQuote] = useState<number>();
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const Layout = { A: VariantA, B: VariantB, C: VariantC }[variant];

  useEffect(() => {
    document.documentElement.dataset.inkAppearance =
      query.get("theme") === "dark" ? "dark" : "light";
    document.title = t.title + " · Tansy Lane";
    for (const link of document.querySelectorAll<HTMLAnchorElement>(".ink-top-navigation a"))
      link.inert = true;
  }, [query, t]);

  function change(key: string, value: string) {
    const next = new URL(url);
    next.searchParams.set(key, value);
    if (key === "thread") {
      setQuote(undefined);
      setDraft("");
    }
    history.replaceState(null, "", next);
    if (key === "lang") {
      pick(value as Language);
      const translated = samples(words[value as Language]);
      setChats((all) =>
        all.map((chat, i) =>
          chat.map((m, j) => ({ ...m, text: translated[i]?.[j]?.text ?? m.text })),
        ),
      );
    }
    setUrl(next);
  }
  function update(id: number, patch: Partial<Message>) {
    setChats((all) =>
      all.map((chat, i) =>
        i === thread ? chat.map((m, j) => (j === id ? { ...m, ...patch } : m)) : chat,
      ),
    );
  }
  function deliver(id: number) {
    update(id, { status: "sending" });
    setTimeout(() => update(id, { status: "sent" }), 1800);
  }
  function send() {
    if (!draft.trim()) return;
    const next: Message = {
      author: me,
      text: draft.trim(),
      quote,
      time: new Date(Date.parse("2000-01-01T" + messages.at(-1)!.time + "Z") + 60000)
        .toISOString()
        .slice(11, 16),
    };
    setChats((all) => all.map((chat, i) => (i === thread ? [...chat, next] : chat)));
    deliver(messages.length);
    setDraft("");
    setQuote(undefined);
    input.current?.focus();
    requestAnimationFrame(() => input.current?.scrollIntoView({ block: "nearest" }));
  }
  const rows = messages.map((m, id) => {
    const count = (m.hearts ?? 0) + Number(!!m.liked);
    return {
      id,
      author: m.author,
      name: t.people[m.author]!,
      body: <Body m={m} messages={messages} t={t} />,
      details: <Details m={m} t={t} retry={() => deliver(id)} />,
      actions: m.text && (
        <div className="actions">
          {!closed && (
            <button
              aria-label={t.reply + " · " + m.text}
              title={t.reply}
              onClick={() => {
                setQuote(id);
                input.current?.focus();
                input.current?.scrollIntoView({ block: "center" });
              }}
            >
              <ReplyIcon />
            </button>
          )}
          {!closed && (
            <button
              aria-label={t.like + " · " + count + " · " + m.text}
              aria-pressed={!!m.liked}
              data-count={count}
              onClick={() => update(id, { liked: !m.liked })}
            >
              <HeartIcon />
              {count || null}
            </button>
          )}
          {closed && count > 0 && (
            <span>
              <HeartIcon /> {count}
            </span>
          )}
        </div>
      ),
    };
  });
  function avatar(i: number) {
    return i === 1 ? (
      <Avatar name={t.direct} decorative />
    ) : (
      <span className="symbol">
        {i === 0 ? <SproutIcon size="comfortable" /> : <CalendarDaysIcon size="comfortable" />}
      </span>
    );
  }
  return (
    <div className="conversation">
      <aside className="threads">
        <h1>{t.title}</h1>
        <Select
          aria-label={t.title}
          value={keys[thread]}
          onChange={(e) => change("thread", e.target.value)}
        >
          {titles.map((title, i) => (
            <option key={i} value={keys[i]}>
              {title}
            </option>
          ))}
        </Select>
        {titles.map((title, i) => {
          const last = chats[i]!.at(-1)!;
          return (
            <button
              key={i}
              aria-current={thread === i ? "true" : undefined}
              onClick={() => change("thread", keys[i]!)}
            >
              {avatar(i)}
              <span>
                <strong>{title}</strong>
                <small dir="auto">{last.text}</small>
              </span>
              <time dir="ltr">{last.time}</time>
            </button>
          );
        })}
      </aside>
      <section className="thread">
        <header>
          {avatar(thread)}
          <div>
            <h2>{titles[thread]}</h2>
            <small>{t.sub[thread]}</small>
          </div>
        </header>
        <div className="stream">
          <div className="day">{t.today}</div>
          <Layout rows={rows} />
        </div>
        {closed ? (
          <footer>
            <LockKeyholeIcon />
            {t.locked}
          </footer>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            {quote !== undefined && (
              <div className="preview">
                <ReplyIcon />
                <bdi>{messages[quote]!.text}</bdi>
                <IconButton
                  aria-label={t.cancel}
                  onClick={() => {
                    setQuote(undefined);
                    input.current?.focus();
                  }}
                >
                  <XIcon />
                </IconButton>
              </div>
            )}
            <Input
              ref={input}
              size="comfortable"
              autoComplete="off"
              aria-label={t.draft}
              placeholder={t.draft}
              value={draft}
              onChange={(e) => setDraft(e.currentTarget.value)}
            />
            <IconButton
              type="submit"
              size="comfortable"
              variant="primary"
              disabled={!draft.trim()}
              aria-label={t.send}
            >
              <SendIcon />
            </IconButton>
          </form>
        )}
      </section>
      <PrototypeSwitcher variant={variant} change={change} />
    </div>
  );
}
