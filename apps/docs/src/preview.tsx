// The page inside a preview's frame: one example, in HTML or in React, as the
// tested file has it, or as the reader has changed it. The frame is a window of
// its own, so the example meets the width, the styles and the scripts that it
// would in an app.
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { editedKey, shownBy } from "./preview-address.ts";
import "./preview.css";

const components = "../../../examples/components";
const htmlExamples = import.meta.glob<string>("../../../examples/components/*/*.html", {
  query: "?raw",
  import: "default",
});
const reactExamples = import.meta.glob<{ default: ComponentType }>(
  "../../../examples/components/*/*.tsx",
);
/** Every component's script, as the HTML example apps load them all. */
const scripts = import.meta.glob("../../../packages/core/src/components/*/script.ts");

const shown = shownBy(location.search);
const file = `${components}/${shown.name}/${shown.example}.${shown.version === "html" ? "html" : "tsx"}`;
const edited = sessionStorage.getItem(editedKey(shown));

try {
  if (shown.version === "html") await showHtml(edited ?? (await load(htmlExamples)));
  else
    await showReact(edited === null ? (await load(reactExamples)).default : await compile(edited));
} catch (error) {
  showProblem(error);
}

async function load<T>(files: Record<string, () => Promise<T>>): Promise<T> {
  const found = files[file];
  if (!found) throw new Error(`There is no example ${shown.example} of ${shown.name}`);
  return found();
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
