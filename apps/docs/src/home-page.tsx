import { SearchBox, SegmentedControl, useAppearance } from "@ezolu/inkframe-react";
import { ArrowDownIcon, ArrowRightIcon, ArrowUpRightIcon } from "@ezolu/inkframe-react/icons";
import { useState } from "react";
import { records, release, type GeneratedRecord } from "./catalogue.ts";
import { AlpineCard, Mark } from "./alpine.tsx";
import { paletteCss, usePalette, Swatches } from "./palette.tsx";
import { addressOf } from "./route.ts";
import { Starters } from "./guides.tsx";
import { track } from "./metrics.tsx";

const ordered = records.toSorted((a, b) => (a.featured ?? Infinity) - (b.featured ?? Infinity));
export const groups: Map<string, GeneratedRecord[]> = Map.groupBy(
  ordered,
  (r) => r.category ?? "Other",
);
export function componentLink(name: string) {
  return addressOf({ page: "component", name });
}
export function label(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1).replaceAll("-", " ");
}

// Keep the gallery separate from the editable preview. A sandbox without
// scripts or navigation shows only the release's markup, never a saved edit.
const styles = Array.from(
  document.head.querySelectorAll('link[rel="stylesheet"], style[data-vite-dev-id]'),
  (s) => s.outerHTML,
).join("");

// The sandbox cannot run scripts. Measure its document from outside, so
// the whole sample fits even after fonts load or the grid changes columns.
function fitSample(frame: HTMLIFrameElement) {
  const card = frame.parentElement!;
  const resize = new ResizeObserver(() => {
    const body = frame.contentDocument?.body;
    if (!body) return;
    const height = Math.ceil(body.getBoundingClientRect().height);
    if (!height) return;
    frame.style.blockSize = `${height}px`;
    const scale = Math.min(
      1,
      card.getBoundingClientRect().width / frame.clientWidth,
      card.clientHeight / height,
    );
    frame.style.transform = `scale(${scale})`;
    frame.style.opacity = "1";
  });
  function loaded() {
    resize.disconnect();
    const body = frame.contentDocument?.body;
    if (!body) return;
    // Give tall, stacked examples a chance to lay out in columns.
    if (!frame.dataset.page && body.offsetHeight > frame.clientWidth)
      frame.style.inlineSize = "680px";
    resize.observe(body);
    resize.observe(card);
  }
  frame.addEventListener("load", loaded);
  return () => {
    frame.removeEventListener("load", loaded);
    resize.disconnect();
  };
}

function Sample({ record }: { record: GeneratedRecord }) {
  const { accent } = usePalette();
  const [appearance] = useAppearance();
  const sample = record.examples[0]!;
  const markup = sample.html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const page = `<!doctype html><html lang="en" ${sample.fillsScreen ? "" : "data-example"} data-ink-appearance="${appearance}"><head>${styles}<style>${paletteCss(accent)}
 html,body{margin:0;overflow:hidden;background:transparent}
 html[data-example] body{padding:12px}
 .ink-appearance-switch[hidden]{display:flex}
 .ink-avatar img[src="data:,"]{display:none}
 .ink-avatar{scale:1.18}
 .ink-tab-panel:not(:first-of-type){display:none}
 .ink-tab-list{margin:0}
 </style></head><body inert>${markup}</body></html>`;
  return (
    <div className="sample" aria-hidden="true" inert>
      <iframe
        ref={fitSample}
        loading="lazy"
        title={sample.shows}
        tabIndex={-1}
        sandbox="allow-same-origin"
        srcDoc={page}
        data-page={sample.fillsScreen}
      />
    </div>
  );
}

export function HomePage() {
  const [category, choose] = useState("All");
  const [query, filter] = useState("");
  const [view, changeView] = useState("grid");
  const list = category === "All" ? ordered : (groups.get(category) ?? []);
  const term = query.trim().toLowerCase().replaceAll("-", " ");
  const shown = list.filter((r) => `${label(r.name)} ${r.use}`.toLowerCase().includes(term));
  return (
    <>
      <section className="hero">
        <div className="bounds introduction">
          <div>
            <div className="eyebrow">
              <i />v{release}
              <span>/</span> MIT licence
            </div>
            <h1>
              Component
              <br />
              catalogue
              <Mark />
            </h1>
            <p>
              Explore {records.length} components for HTML and React.
              <br /> Try them live, pick a theme and copy the code.
            </p>
            <div className="actions">
              <a className="ink-button" data-size="comfortable" href="#components">
                Browse components <ArrowDownIcon />
              </a>
              <a className="outline" href={addressOf({ page: "guide", slug: "getting-started" })}>
                Get started <ArrowRightIcon />
              </a>
            </div>
          </div>
          <AlpineCard />
        </div>
      </section>
      <div className="bounds">
        <section id="components" className="explorer">
          <div className="toolbar">
            <h2>
              Components <sup aria-live="polite">{shown.length}</sup>
            </h2>
            <div className="tools">
              <SearchBox
                aria-label="Filter components"
                placeholder="Filter components"
                value={query}
                onChange={(e) => filter(e.target.value)}
                onBlur={() => {
                  if (term && !shown.length) track("empty_search");
                }}
              />
              <SegmentedControl
                name="display"
                aria-label="Display"
                value={view}
                onValueChange={changeView}
                options={[
                  { label: "Grid", value: "grid" },
                  { label: "List", value: "list" },
                ]}
              />
            </div>
          </div>
          <div className="browser">
            <fieldset className="category">
              <legend className="catalogue-hidden">Category</legend>
              {["All", ...groups.keys()].map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="category"
                    checked={category === key}
                    onChange={() => choose(key)}
                  />
                  {key}
                  <span>{groups.get(key)?.length ?? records.length}</span>
                </label>
              ))}
            </fieldset>
            {shown.length ? (
              <ul className={"tiles " + view} role="list" aria-label="Components">
                {shown.map((r) => (
                  <li key={r.name}>
                    {view === "grid" && <Sample record={r} />}
                    <a href={componentLink(r.name)} aria-label={r.name}>
                      {label(r.name)}
                      <ArrowUpRightIcon />
                    </a>
                    {view === "list" && <p>{r.use}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <div role="status" className="empty">
                <Mark />
                <h3>No components found</h3>
                <button
                  className="outline"
                  type="button"
                  onClick={() => {
                    filter("");
                    choose("All");
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </section>
        <section className="promo">
          <div>
            <h2>
              Make it yours<em>.</em>
            </h2>
            <p>Preview your colours, fonts and logo on a working app.</p>
            <a href={addressOf({ page: "theme" })} className="outline">
              Build a theme <ArrowRightIcon />
            </a>
          </div>
          <Swatches />
        </section>
        <Starters />
      </div>
    </>
  );
}
