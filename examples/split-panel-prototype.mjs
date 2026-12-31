// Throwaway Members drawing. ?variant=A and B follow the screen, C follows the panel.
// Build a standalone page so the links and container queries can be tried without JS.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const read = (file) => readFileSync(file, "utf8");
const core = "packages/core/src/";
const generated = core + "generated/";
const components =
  "app-name avatar badge card container empty-state heading icon link list meter sidebar split-panel stack text top-navigation";
const styles = [
  read(generated + "tokens.css"),
  read(generated + "fonts.css").replaceAll(
    /url\("\.\/(fonts\/[^"]+)"\)/g,
    (_, file) => `url(data:font/woff2;base64,${readFileSync(generated + file).toString("base64")})`,
  ),
  read(core + "current.css"),
  ...components
    .split(" ")
    .map((name) => read(core + "components/" + name + "/style.css").replace(/^@import .+$/gm, "")),
  read("examples/theme/theme.css").replaceAll(
    /url\("(logo[^"]+)"\)/g,
    (_, file) =>
      `url(data:image/svg+xml;base64,${readFileSync("examples/theme/" + file).toString("base64")})`,
  ),
  read("examples/html/split-panel-prototype.css"),
];
const icon = (name) =>
  read(generated + "icons/" + name + ".svg").replace(
    "<svg ",
    name === "arrow-left" ? "<svg data-directional " : "<svg ",
  );
const members = JSON.parse(read("examples/app/members.json"));
// A longer surname makes the width available beside the amount easy to compare.
members.find((person) => person.name === "Ines Okafor").name = "Ines Okafor-Santos";
const words = JSON.parse(read("examples/app/words.json"));
const extra = {
  "Back to members": ["العودة إلى الأعضاء", "اراکین پر واپس جائیں"],
  "Choose a member": ["اختر عضوًا", "رکن منتخب کریں"],
  "See their payments and garden bed here.": [
    "تظهر هنا دفعات العضو وحوضه.",
    "رکن کی ادائیگیاں اور کیاری یہاں دیکھیں۔",
  ],
  Current: ["الحالي", "موجودہ"],
  "Annual dues": ["الرسوم السنوية", "سالانہ فیس"],
  "Balance due": ["المبلغ المتبقي", "باقی رقم"],
  "Garden bed": ["حوض الزراعة", "کیاری"],
  "Member since": ["عضو منذ", "رکنیت کا آغاز"],
  Email: ["البريد الإلكتروني", "ای میل"],
  "Amina Yusuf": ["أمينة يوسف", "آمنہ یوسف"],
  "Bilal Haddad": ["بلال حداد", "بلال حداد"],
  "Chen Wei": ["تشن وي", "چن وی"],
  "Dara Novak": ["دارا نوفاك", "دارا نوواک"],
  "Ines Okafor-Santos": ["إينيس أوكافور سانتوس", "اینیس اوکافور سانتوس"],
};
const t = (en) =>
  `<span data-ar="${words[en]?.ar ?? extra[en][0]}" data-ur="${words[en]?.ur ?? extra[en][1]}">${en}</span>`;
const key = (name) => name.split(" ")[0].toLowerCase();
const avatar = (name, size) =>
  `<span class="ink-avatar" data-size="${size}" aria-hidden="true">${name
    .split(" ")
    .map((part) => part[0])
    .join("")}</span>`;
const money = (amount) => `<bdi dir="ltr">${amount}</bdi>`;

// Each fragment stands in for a server-rendered selection, including aria-current.
// Only one copy of each row participates in layout or the accessibility tree.
function row({ name, paid }, current) {
  return `<li class="ink-list-item ${key(name)} ${current ? "picked" : "plain"}">
    ${avatar(name, "compact")}
    <div class="ink-list-item-body"><p class="ink-list-item-title">
      <a class="ink-link" data-standalone href="#${key(name)}" ${current ? 'aria-current="true"' : ""}>${t(name)}</a>
      ${current ? `<span class="ink-badge">${icon("check")}${t("Current")}</span>` : ""}
    </p></div>
    <div class="ink-list-item-end">${money(paid)}</div>
  </li>`;
}
function group(status) {
  const people = members.filter((person) => person.status === status);
  return `<div class="ink-stack" data-gap="1">
    <h2 class="ink-heading" data-size="part">${t(status === "paid" ? "Paid" : "Owing")}</h2>
    <ul class="ink-list" role="list">${people.map((person) => row(person, false) + row(person, true)).join("")}</ul>
  </div>`;
}
function detail({ name, paid, status }, index) {
  const id = key(name);
  const amount = Number(paid.slice(1));
  const facts = [
    ["Balance due", money("£" + (120 - amount).toFixed(2))],
    ["Garden bed", `<bdi>A${12 + index}</bdi>`],
    ["Member since", 2020 + index],
    ["Email", `<bdi>${id}@example.org</bdi>`],
  ];
  return `<article id="${id}" tabindex="-1" aria-labelledby="${id}-name" class="ink-stack" data-gap="6">
    <a class="back ink-link" data-standalone href="#members">${icon("arrow-left")} ${t("Back to members")}</a>
    <div class="ink-stack" data-direction="row" data-gap="3">
      ${avatar(name, "comfortable")}
      <h2 class="ink-heading" id="${id}-name">${t(name)}</h2>
      <span class="ink-badge" data-status="${amount === 120 ? "success" : "warning"}">${t(status === "paid" ? "Paid" : "Owing")}</span>
    </div>
    <div class="ink-meter">
      <div class="ink-meter-header"><span class="ink-meter-label" id="${id}-dues">${t("Annual dues")}</span>
      <span class="ink-meter-value" dir="ltr">${paid} / £120.00</span></div>
      <div class="ink-meter-track" role="meter" aria-labelledby="${id}-dues" aria-valuemin="0" aria-valuemax="120"
        aria-valuenow="${amount}" style="--ink-meter-value:${amount / 1.2}%"></div>
    </div>
    <dl class="ink-text">${facts.map(([label, value]) => `<div><dt>${t(label)}</dt><dd>${value}</dd></div>`).join("")}</dl>
  </article>`;
}

for (const { name } of members) {
  const id = key(name);
  styles.push(`.panel:has(#${id}:target) .${id}.plain {display:none}
    .panel:has(#${id}:target) .${id}.picked {display:flex}`);
}
const page = read("examples/html/members.html");
const header = page
  .match(/<header[\s\S]*?<\/header>/)[0]
  .replace("<header", "<header inert")
  .replace(/>(Beds|Members|Plan and billing|Settings)</g, (_, word) => ">" + t(word) + "<");
const sidebar = `<aside class="ink-sidebar" inert>
  <span class="ink-app-name"><span class="ink-app-name-logo"></span>Tansy Lane</span>
  <nav class="ink-sidebar-nav"><ul role="list">
  ${["Beds", "Members", "Plan and billing", "Settings"]
    .map(
      (word, i) => `<li><span class="ink-sidebar-item" ${i === 1 ? 'aria-current="page"' : ""}>
    ${icon(["sprout", "users", "credit-card", "settings"][i])}${t(word)}</span></li>`,
    )
    .join("")}
  </ul></nav></aside>`;
const panel = `<main class="ink-container ink-stack" data-size="wide">
  <h1 class="ink-heading" tabindex="-1" id="members">${t("Members")}</h1>
  <div class="panel ink-split-panel" data-wider="end">
    <nav aria-labelledby="members" class="ink-stack">${group("owing")}${group("paid")}</nav>
    <section class="ink-card">
      <div class="ink-empty-state">${icon("users")}<h2 class="ink-heading">${t("Choose a member")}</h2>
        <p class="ink-text">${t("See their payments and garden bed here.")}</p></div>
      ${members.map(detail).join("")}
    </section>
  </div></main>`;

// No prototype controls or example changes in the ordinary build.
const folder = resolve("examples/dist/split-panel-prototype");
mkdirSync(folder, { recursive: true });
const file = resolve(folder, "members.html");
writeFileSync(
  file,
  read("examples/prototype-switcher.html")
    .replace("/* STYLES */", () => styles.join("\n"))
    .replace("<!-- MEMBERS -->", () => `${sidebar}<div class="sheet">${header}${panel}</div>`),
);
console.log(`Open ${pathToFileURL(file).href}?variant=C#bilal`);
