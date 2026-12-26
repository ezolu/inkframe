import { AppearanceSwitch, Dialog, IconButton, SearchBox } from "@ezolu/inkframe-react";
import { MenuIcon, PaletteIcon, SearchIcon, ArrowUpRightIcon } from "@ezolu/inkframe-react/icons";
import { useEffect, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./app.css";
import "./site.css";
import { release, records, tokenGroups } from "./catalogue.ts";
import { catalogueTitle, privatePreview } from "./publication.ts";
import { ReleaseMenu } from "./release-menu.tsx";
import { ComponentPage } from "./component-page.tsx";
import { HomePage, componentLink, label } from "./home-page.tsx";
import { addressOf, currentRoute, guides, type Guide, type Route } from "./route.ts";
import { ThemePage } from "./theme-page.tsx";
import { TokensPage } from "./tokens-page.tsx";
import {
  PaletteProvider,
  receivePreset,
  resetAppearance,
  Swatches,
  usePalette,
} from "./palette.tsx";
import { Mark } from "./alpine.tsx";
import { GuidePage } from "./guides.tsx";
import { Consent, track } from "./metrics.tsx";

const route = currentRoute();
const pages = [
  { label: "Get started", route: { page: "guide", slug: "getting-started" } },
  { label: "Components", route: { page: "home" } },
  { label: "Tokens", route: { page: "tokens", group: "color" } },
  { label: "Theme builder", route: { page: "theme" } },
  { label: "Showcase", route: { page: "guide", slug: "showcase" } },
  { label: "Starters", route: { page: "guide", slug: "starters" } },
] satisfies { label: string; route: Route }[];
// Modal dismissal restores focus to its trigger. For an in-page destination
// move on to the target after the browser has finished that restoration.
function followLink(link: HTMLAnchorElement, close?: () => void) {
  if (!close) return;
  const target = new URL(link.href);
  if (target.pathname === location.pathname && target.search === location.search && target.hash) {
    const id = target.hash.slice(1);
    link.closest("dialog")?.addEventListener(
      "close",
      () =>
        requestAnimationFrame(() => {
          const section = document.getElementById(id);
          if (!section) return;
          section.tabIndex = -1;
          section.focus({ preventScroll: true });
          section.scrollIntoView();
        }),
      { once: true },
    );
  }
  close();
}

function Links({ onChoose }: { onChoose?: () => void }) {
  return (
    <>
      {pages.map((item) => {
        const dest = item.route;
        const current =
          dest.page === "home"
            ? route.page === "home" || route.page === "component"
            : dest.page === "guide"
              ? route.page === "guide" && route.slug.startsWith(dest.slug)
              : route.page === dest.page;
        return (
          <a
            key={item.label}
            onClick={(e) => followLink(e.currentTarget, onChoose)}
            href={
              dest.page === "home"
                ? route.page === "home"
                  ? "#components"
                  : "./#components"
                : addressOf(dest)
            }
            aria-current={current ? "page" : undefined}
          >
            {item.label}
          </a>
        );
      })}
      <a href="https://github.com/ezolu/inkframe">
        GitHub <ArrowUpRightIcon />
      </a>
    </>
  );
}
const index = [
  ...records.map((r) => ({
    title: label(r.name),
    detail: r.category ?? "Component",
    href: componentLink(r.name),
  })),
  ...Object.entries(guides).map(([slug, title]) => ({
    title,
    detail: "Guide",
    href: addressOf({ page: "guide", slug: slug as Guide }),
  })),
  ...pages
    .slice(2, 4)
    .map((p) => ({ title: p.label, detail: "Reference", href: addressOf(p.route) })),
  ...records.flatMap((r) =>
    r.examples.map((e) => ({
      title: e.shows,
      detail: label(r.name),
      href: componentLink(r.name) + "#example-" + r.name + "-" + e.id,
    })),
  ),
  ...[...tokenGroups].flatMap(([group, tokens]) =>
    tokens.map((t) => ({
      title: t.property,
      detail: "Token",
      href: addressOf({ page: "tokens", group }) + "#" + t.name,
    })),
  ),
];
const recentKey = "ink-recent-pages";
function recent() {
  try {
    return (JSON.parse(localStorage.getItem(recentKey) ?? "[]") as string[]).slice(0, 4);
  } catch {
    return [];
  }
}
function Search({ close }: { close: () => void }) {
  const [q, set] = useState("");
  const normalized = q.trim().toLowerCase().replaceAll("-", " ");
  const last = recent();
  const found = normalized
    ? index.filter((i) =>
        (i.title + " " + i.detail).toLowerCase().replaceAll("-", " ").includes(normalized),
      )
    : index.toSorted((a, b) => last.indexOf(b.href) - last.indexOf(a.href));
  return (
    <div
      className="finder"
      onKeyDown={(e) => {
        const links = Array.from(e.currentTarget.querySelectorAll("a"));
        const pos = links.indexOf(document.activeElement as HTMLAnchorElement);
        if (e.key === "Enter" && pos === -1) {
          e.preventDefault();
          links[0]?.click();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const next = pos + (e.key === "ArrowDown" ? 1 : -1);
          if (next < 0) e.currentTarget.querySelector("input")?.focus();
          else links[next]?.focus();
        }
      }}
    >
      <SearchBox
        aria-label="Search catalogue"
        placeholder="Find components, examples, guides and tokens"
        value={q}
        onChange={(e) => set(e.target.value)}
        onBlur={() => {
          if (normalized && !found.length) track("empty_search");
        }}
      />
      <div className="results">
        {found.length ? (
          found.slice(0, 40).map((i) => (
            <a
              key={i.href}
              href={i.href}
              onClick={(e) => {
                followLink(e.currentTarget, close);
                try {
                  localStorage.setItem(
                    recentKey,
                    JSON.stringify([...last.filter((x) => x !== i.href), i.href].slice(-4)),
                  );
                } catch {
                  /* Optional history. */
                }
              }}
            >
              {i.title}
              <small>{!normalized && last.includes(i.href) ? "Recent" : i.detail}</small>
            </a>
          ))
        ) : (
          <p role="status">No results. Try “dialog” or “colour”.</p>
        )}
      </div>
    </div>
  );
}
function Header() {
  const [panel, open] = useState<"Menu" | "Search" | "Appearance" | null>(null);
  const { change } = usePalette();
  useLayoutEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key.toLowerCase() === "k" || event.code === "KeyK")
      ) {
        event.preventDefault();
        open("Search");
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (panel === "Search") document.querySelector<HTMLInputElement>(".finder input")?.focus();
  }, [panel]);
  return (
    <header className="mast">
      <div className="bounds">
        <a className="wordmark" aria-label={`InkFrame ${release}`} href="./">
          InkFrame
          <Mark />
        </a>
        <nav aria-label="Catalogue">
          <Links />
        </nav>
        <div className="tools">
          <button
            type="button"
            className="open-search"
            aria-label="Search catalogue"
            onClick={() => open("Search")}
          >
            <SearchIcon size="comfortable" />
            <span>Search</span>
            <kbd aria-hidden="true" />
          </button>
          <IconButton
            aria-label="Change appearance"
            title="Change appearance"
            onClick={() => open("Appearance")}
          >
            <PaletteIcon size="comfortable" />
          </IconButton>
          <IconButton className="mobile-menu" aria-label="Menu" onClick={() => open("Menu")}>
            <MenuIcon size="comfortable" />
          </IconButton>
        </div>
      </div>
      <Dialog
        title={panel}
        open={panel !== null}
        closeLabel="Close"
        placement={panel === "Menu" ? "end" : "center"}
        onOpenChange={() => open(null)}
      >
        {panel === "Search" ? (
          <Search close={() => open(null)} />
        ) : panel === "Menu" ? (
          <nav className="drawer" aria-label="Pages">
            <Links onChoose={() => open(null)} />
          </nav>
        ) : panel === "Appearance" ? (
          <div className="preferences">
            <AppearanceSwitch />
            <Swatches />
            <button
              type="button"
              className="outline"
              onClick={() => {
                change("coral");
                resetAppearance();
              }}
            >
              Reset to defaults
            </button>
          </div>
        ) : null}
      </Dialog>
    </header>
  );
}
function Page({ route }: { route: Route }) {
  switch (route.page) {
    case "home":
      return <HomePage />;
    case "component":
      return <ComponentPage name={route.name} />;
    case "tokens":
      return <TokensPage group={route.group} />;
    case "theme":
      return <ThemePage />;
    case "guide":
      return <GuidePage slug={route.slug} />;
  }
}
function Catalogue() {
  useEffect(() => {
    if (route.page === "home") document.title = catalogueTitle(location.origin);
    const hash = location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, []);
  return (
    <PaletteProvider>
      <a href={location.pathname + location.search + "#content"} className="skip">
        Skip to content
      </a>
      <Header />
      <div className="bounds status">
        {privatePreview(location.origin) && <span>Private preview</span>}
        <ReleaseMenu />
      </div>
      <main id="content" className={route.page === "home" ? "" : "bounds inner"}>
        <Page route={route} />
      </main>
      <footer className="bounds footer">
        <a className="wordmark" href="./">
          InkFrame
          <Mark />
        </a>
        <span>v{release} · MIT</span>
        <a href="https://ezolu.com/">
          by Ezolu <ArrowUpRightIcon />
        </a>
        <Consent />
      </footer>
    </PaletteProvider>
  );
}
receivePreset();
createRoot(document.getElementById("root")!).render(<Catalogue />);
