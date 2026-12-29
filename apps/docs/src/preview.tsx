// The page inside a preview's frame: one example, in HTML or in React, as the
// metadata of the release holds the tested file, or as the reader has changed it.
// So a release's previews are its own examples. The frame is a window of
// its own, so the example meets the width, the styles and the scripts that it
// would in an app, and the language, direction and appearance the reader chose.
// Asked for a state, it brings it about by the record's steps.
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { translate } from "../../../examples/translate.ts";
import { recordOf, release } from "./catalogue.ts";
import { editedKey, shownBy } from "./preview-address.ts";
import "./preview.css";

/** Every component's script, as the HTML example apps load them all. */
const scripts = import.meta.glob("../../../packages/core/src/components/*/script.ts");

const shown = shownBy(location.search);
// A state is brought about as the checks do it, in the example as it was tested.
const edited = shown.state ? null : sessionStorage.getItem(editedKey(shown, release));
const record = recordOf(shown.name);
const state = record?.states.find(({ name }) => name === shown.state);

if (!record?.examples.find((e) => e.id === shown.example)?.fillsScreen)
  document.documentElement.dataset.example = "";
surround();
keepPagePut();
try {
  const source = edited ?? tested();
  if (shown.version === "html") await showHtml(source);
  else await showReact(await compile(source));
  if (state?.do) {
    const { act, moment } = await import("./act.ts");
    // React draws the example a moment after it starts, if it draws anything.
    const drawing = Date.now();
    while (document.querySelector("#root")?.childElementCount === 0) {
      if (Date.now() - drawing > 2000) throw new Error("The example shows nothing to act on");
      await moment();
    }
    await document.fonts.ready;
    await moment();
    await act(state.do, (name) => {
      const translation = record?.text[name];
      if (shown.long && translation?.long) return translation.long[shown.language];
      return shown.language === "en" ? name : (translation?.[shown.language] ?? name);
    });
  }
} catch (error) {
  showProblem(error);
}

/**
 * Focus in a frame scrolls the catalogue's page to the frame as well, so a state's
 * steps, or an example's script, would pull the page from under the reader as its
 * frame opens. So focus scrolls nothing, and what takes it is then brought into
 * view within the frame alone: an example that fills a screen scrolls inside it.
 */
function keepPagePut(): void {
  for (const kind of [HTMLElement, SVGElement]) {
    const { value: focus } = Object.getOwnPropertyDescriptor(kind.prototype, "focus")!;
    kind.prototype.focus = function (this: HTMLElement | SVGElement, options?: FocusOptions) {
      Reflect.apply(focus as HTMLElement["focus"], this, [{ ...options, preventScroll: true }]);
      if (!options?.preventScroll && document.activeElement === this) reveal(this);
    };
  }
}

/** Scrolls each box around a part, inside this frame, as little as shows it. */
function reveal(part: Element): void {
  for (let box = part.parentElement; box; box = box.parentElement) {
    const outer = box === document.documentElement;
    const { overflowY, overflowX } = getComputedStyle(box);
    const scrolls = (overflow: string) => outer || /auto|scroll/.test(overflow);
    const seen = outer
      ? { top: 0, bottom: innerHeight, left: 0, right: innerWidth }
      : box.getBoundingClientRect();
    const { top, bottom, left, right } = part.getBoundingClientRect();
    const by = (start: number, end: number, from: number, to: number) =>
      start < from ? start - from : end > to ? Math.min(end - to, start - from) : 0;
    const down = scrolls(overflowY) ? by(top, bottom, seen.top, seen.bottom) : 0;
    const across = scrolls(overflowX) ? by(left, right, seen.left, seen.right) : 0;
    if (down || across) (outer ? window : box).scrollBy(across, down);
  }
}

/** The language, direction and appearance the reader chose, for this frame alone. */
function surround(): void {
  const root = document.documentElement;
  root.lang = shown.language;
  root.dir = shown.dir ?? (shown.language === "en" ? "ltr" : "rtl");
  // The record's texts in the language asked for, as the browser checks put them.
  const { language, long, dir } = shown;
  translate(record?.text ?? {}, { language, long, ...(dir && { dir }) });
  const { appearance } = shown;
  if (!appearance) return;
  root.dataset.explicitAppearance = "";
  root.dataset.inkAppearance = appearance;
  // A Light or Dark chosen in the catalogue, in this tab or another, changes the
  // others; this frame keeps what the reader asked of it.
  addEventListener("storage", () => (root.dataset.inkAppearance = appearance));
}

/** The example as the checks of this release ran it. */
function tested(): string {
  const example = record?.examples.find(({ id }) => id === shown.example);
  if (!example) throw new Error(`There is no example ${shown.example} of ${shown.name}`);
  return example[shown.version];
}

async function showHtml(source: string): Promise<void> {
  // The browser makes something of any text. A tag cut off at the end, it drops in silence.
  if (/<[^>]*$/.test(source)) throw new Error("The last tag is not finished: it needs its >");
  document.body.innerHTML = source;
  // Scripts that innerHTML puts in a page do not run, so each is made again.
  for (const old of document.body.querySelectorAll("script")) {
    const script = document.createElement("script");
    for (const { name, value } of old.attributes) script.setAttribute(name, value);
    script.textContent = old.textContent;
    old.replaceWith(script);
  }
  await Promise.all(Object.values(scripts).map((load) => load()));
}

async function compile(source: string): Promise<ComponentType> {
  const { compileExample } = await import("./compile.ts");
  return compileExample(source);
}

async function showReact(Example: ComponentType): Promise<void> {
  const root = document.createElement("div");
  root.id = "root";
  document.body.replaceChildren(root);
  createRoot(root, {
    onUncaughtError: (error) => showProblem(error),
  }).render(<Example />);
}

function showProblem(error: unknown): void {
  const problem = document.createElement("pre");
  problem.role = "alert";
  problem.className = "catalogue-preview-problem";
  problem.textContent = error instanceof Error ? error.message : String(error);
  document.body.replaceChildren(problem);
}
