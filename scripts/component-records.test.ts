import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";
import { componentProblems, readRecords } from "./component-records.ts";

const save = { role: "button", name: "Save" };
const record = {
  use: "Does something",
  properties: [{ name: "type", type: "string", use: "What it does" }],
  events: [{ when: "It is pressed", html: "click" }],
  states: [{ name: "hover", means: "The pointer is over it", do: [{ hover: save }] }],
  keyboard: [{ keys: "Tab", does: "Moves to it", then: { focus: save } }],
  accessibility: ["Say what it does."],
  recommended: ["The main action."],
  mistakes: ["Two main actions."],
  examples: { example: { shows: "One action", tree: '- button "Save"' } },
  text: { Save: { ar: "حفظ", ur: "محفوظ", long: { en: "Save all", ar: "حفظ", ur: "محفوظ" } } },
};

const button = {
  "packages/core/src/components/button/style.css": ".ink-button { color: var(--ink-color-ring); }",
  "packages/react/src/components/button/index.tsx": "",
  "examples/components/button/example.html": "<button>Save</button>\n",
  "examples/components/button/example.tsx": "export default () => <button>Save</button>;\n",
  "examples/components/button/record.ts": source(record),
};

function source(value: object): string {
  return `export default ${JSON.stringify(value)};`;
}

function repoWith(files: Record<string, string>): URL {
  const folder = mkdtempSync(join(tmpdir(), "records-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  return pathToFileURL(`${folder}/`);
}

test("a record gains its name, its examples' source and the custom properties it reads", async () => {
  const [found] = await readRecords(repoWith(button));

  expect(found).toMatchObject({
    name: "button",
    use: "Does something",
    variables: [{ name: "--ink-color-ring", use: "The outline of what has focus" }],
    examples: [
      {
        id: "example",
        shows: "One action",
        html: "<button>Save</button>\n",
        react: "export default () => <button>Save</button>;\n",
      },
    ],
  });
});

test("a whole component has no problem", async () => {
  expect(await componentProblems(repoWith(button))).toEqual([]);
});

test.each<[string, Record<string, string>, string]>([
  [
    "a component without a record",
    { "packages/react/src/components/tabs/index.tsx": "" },
    "tabs: no examples/components/tabs/record.ts",
  ],
  [
    "an example in HTML alone",
    { "examples/components/button/disabled.html": "" },
    "button: disabled.html has no disabled.tsx",
  ],
  [
    "an example its record does not name",
    {
      "examples/components/button/disabled.html": "",
      "examples/components/button/disabled.tsx": "",
    },
    "button: the record does not say what the example disabled shows",
  ],
  [
    "an example with no files",
    {
      "examples/components/button/record.ts": source({
        ...record,
        examples: { ...record.examples, loading: { shows: "Waiting", tree: "" } },
      }),
    },
    "button: no loading.html and loading.tsx",
  ],
  [
    "a custom property nobody has described",
    { "packages/core/src/components/button/style.css": "a { gap: var(--ink-button-gap); }" },
    "button: the record does not say what --ink-button-gap is for",
  ],
  [
    "a state of an example there is not",
    {
      "examples/components/button/record.ts": source({
        ...record,
        states: [{ name: "disabled", means: "Cannot be pressed", example: "disabled" }],
      }),
    },
    "button: there is no example disabled",
  ],
  [
    "no long text",
    {
      "examples/components/button/record.ts": source({
        ...record,
        text: { Save: { ar: "حفظ", ur: "محفوظ" } },
      }),
    },
    "button: no text has a long form",
  ],
  [
    "no guidance",
    { "examples/components/button/record.ts": source({ ...record, mistakes: [] }) },
    "button: mistakes is empty",
  ],
  [
    "a control used by more than Tab without a state of focus",
    {
      "examples/components/button/record.ts": source({
        ...record,
        keyboard: [...record.keyboard, { keys: "Enter", from: save, does: "Presses it" }],
      }),
    },
    "button: it answers keys or a pointer, and no state of the focus kind shows it",
  ],
  [
    "a control with a pointer's click without a state of focus",
    {
      "examples/components/button/record.ts": source({
        ...record,
        pointer: [{ click: save, does: "Presses it" }],
      }),
    },
    "button: it answers keys or a pointer, and no state of the focus kind shows it",
  ],
])("%s is a problem", async (_, files, problem) => {
  expect(await componentProblems(repoWith({ ...button, ...files }))).toContain(problem);
});

test("every component of this repo is whole", async () => {
  expect(await componentProblems(new URL("../", import.meta.url))).toEqual([]);
});

test("the catalogue includes tokens read by a shared component rule", async () => {
  const [found] = await readRecords(
    repoWith({
      ...button,
      "packages/core/src/components/button/style.css": '@import "../../current.css";',
      "packages/core/src/current.css": ".item { outline-color: var(--ink-color-ring); }",
    }),
  );
  expect(found?.variables).toEqual([
    { name: "--ink-color-ring", use: "The outline of what has focus" },
  ]);
});
