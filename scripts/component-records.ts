import { existsSync, globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import {
  type ComponentRecord,
  type GeneratedRecord,
  kindOf,
} from "../examples/component-record.ts";
import { withSharedRules } from "../packages/core/scripts/layers.ts";
import { readTokens } from "../packages/tokens/src/read.ts";
import { componentsWith } from "./component-folders.ts";

/** Every component's record, with what its folders say already. */
export async function readRecords(repo: URL): Promise<GeneratedRecord[]> {
  const folder = new URL("examples/components/", repo);
  const names = componentsWith("record.ts", folder);
  return Promise.all(
    names.map(async (name) => {
      const record = await readRecord(name, repo);
      return {
        name,
        ...record,
        variables: customProperties(name, repo).map((property) => ({
          name: property,
          use: record.variables?.[property] ?? tokenUses.get(property) ?? "",
        })),
        examples: Object.entries(record.examples).map(([id, example]) => ({
          id,
          ...example,
          html: read(new URL(`${name}/${id}.html`, folder)),
          react: read(new URL(`${name}/${id}.tsx`, folder)),
        })),
      };
    }),
  );
}

/** What a component's folders and its record leave out, or disagree on. */
export async function componentProblems(repo: URL): Promise<string[]> {
  const examples = new URL("examples/components/", repo);
  const recorded = componentsWith("record.ts", examples);
  const made = [
    ...componentsWith("style.css", new URL("packages/core/src/components/", repo)),
    ...componentsWith("index.tsx", new URL("packages/react/src/components/", repo)),
    ...componentsWith("example.html", examples),
    ...componentsWith("example.tsx", examples),
  ];
  const missing = [...new Set(made)]
    .filter((name) => !recorded.includes(name))
    .map((name) => `${name}: no examples/components/${name}/record.ts`);
  const problems = await Promise.all(
    recorded.map(async (name) =>
      recordProblems(name, await readRecord(name, repo), repo).map(
        (problem) => `${name}: ${problem}`,
      ),
    ),
  );
  return [...missing, ...problems.flat()];
}

const lists = [
  "properties",
  "states",
  "keyboard",
  "accessibility",
  "recommended",
  "mistakes",
] as const;

function recordProblems(name: string, record: ComponentRecord, repo: URL): string[] {
  const folder = new URL(`examples/components/${name}/`, repo);
  const inHtml = filesIn(folder, ".html");
  const inReact = filesIn(folder, ".tsx");
  const inRecord = Object.keys(record.examples);
  const places = [...record.states, ...record.keyboard, ...(record.pointer ?? [])];
  const states = record.states.map((state) => state.name);

  return [
    ...lists.filter((list) => record[list].length === 0).map((list) => `${list} is empty`),
    ...inHtml.filter((id) => !inReact.includes(id)).map((id) => `${id}.html has no ${id}.tsx`),
    ...inReact.filter((id) => !inHtml.includes(id)).map((id) => `${id}.tsx has no ${id}.html`),
    ...inHtml
      .filter((id) => !inRecord.includes(id))
      .map((id) => `the record does not say what the example ${id} shows`),
    ...inRecord
      .filter((id) => !inHtml.includes(id) && !inReact.includes(id))
      .map((id) => `no ${id}.html and ${id}.tsx`),
    ...places
      .filter(({ example = "example" }) => !inRecord.includes(example))
      .map(({ example }) => `there is no example ${example}`),
    ...states
      .filter((state, at) => !/^[a-z0-9-]+$/.test(state) || states.indexOf(state) !== at)
      .map((state) => `the state ${state} needs a name of its own, in kebab-case`),
    ...customProperties(name, repo)
      .filter((property) => !record.variables?.[property] && !tokenUses.has(property))
      .map((property) => `the record does not say what ${property} is for`),
    ...(Object.values(record.text).some(({ long }) => long) ? [] : ["no text has a long form"]),
    ...(answers(record) && !record.states.some((state) => kindOf(state) === "focus")
      ? ["it answers keys or a pointer, and no state of the focus kind shows it"]
      : []),
  ];
}

/** Whether a person does more with it than pass over it with Tab. */
function answers({ keyboard, pointer = [] }: ComponentRecord): boolean {
  return pointer.length > 0 || keyboard.some(({ keys }) => !/^(?:Shift\+)?Tab$/.test(keys));
}

async function readRecord(name: string, repo: URL): Promise<ComponentRecord> {
  const file = new URL(`examples/components/${name}/record.ts`, repo);
  const { default: record } = (await import(file.href)) as { default: ComponentRecord };
  return record;
}

const tokenUses = new Map<string, string>(
  readTokens().flatMap(({ name: group, tokens }) =>
    Object.entries(tokens).map(([name, { use }]) => [`--ink-${group}-${name}`, use]),
  ),
);

function customProperties(name: string, repo: URL): string[] {
  const source = new URL("packages/core/src/", repo);
  const css = withSharedRules(read(new URL(`components/${name}/style.css`, source)), source);
  return [...new Set(css.match(/--ink-[\w-]+/g))].toSorted();
}

function filesIn(folder: URL, extension: string): string[] {
  return globSync(`*${extension}`, { cwd: fileURLToPath(folder) }).map((file) =>
    basename(file, extension),
  );
}

function read(file: URL): string {
  return existsSync(file) ? readFileSync(file, "utf8") : "";
}
