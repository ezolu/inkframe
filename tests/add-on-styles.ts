// Puts screens of an add-on in the React starter, as its README.md says, and looks for
// their styles in what is built. One add-on is a folder beside the app, and the other a
// package that is installed. Tailwind CSS reads neither unless the app names it.
import { globSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Run = (command: string, args: string[], cwd: string) => Promise<string>;

/** Each add-on, with a class that nothing else has, and its rule in the built styles. */
const addOns = [
  { file: "folder.tsx", className: "tracking-[0.123em]", rule: /letter-spacing:0?\.123em/ },
  { file: "package.tsx", className: "tracking-[0.321em]", rule: /letter-spacing:0?\.321em/ },
];

/** Builds a starter that is installed, with the add-ons. It changes the app given. */
export async function checkAddOnStyles(app: string, run: Run): Promise<void> {
  const beside = join(app, "../your-add-on");
  const installed = join(app, "../installed-add-on");
  for (const [folder, { file, className }] of [
    [join(beside, "src"), addOns[0]!],
    [installed, addOns[1]!],
  ] as const) {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, file), screen(className));
  }
  // As pnpm has it in a workspace: a link to the add-on, which has React and InkFrame in reach.
  symlinkSync(installed, join(app, "node_modules/your-add-on"), "dir");
  for (const folder of [beside, installed]) {
    symlinkSync(join(app, "node_modules"), join(folder, "node_modules"), "dir");
  }

  const page = readFileSync(join(app, "beds.html"), "utf8");
  writeFileSync(join(app, "reports.html"), page.replace("/src/beds.tsx", "/src/reports.tsx"));
  writeFileSync(
    join(app, "src/reports.tsx"),
    `import { Screen as Beside } from "../../your-add-on/src/folder.tsx";
import { Screen as Installed } from "your-add-on/package.tsx";
import { show, Signed } from "./parts.tsx";

show(
  <Signed page="beds.html">
    <Beside />
    <Installed />
  </Signed>,
);
`,
  );

  const unnamed = await builtStyles(app, run);
  if (addOns.some(({ rule }) => rule.test(unnamed))) {
    throw new Error(
      "An add-on that src/app.css does not name has its styles, so this proves nothing",
    );
  }

  // The lines that src/app.css has ready in a comment, put just below it, as README.md says.
  const file = join(app, "src/app.css");
  const styles = readFileSync(file, "utf8");
  const [comment] = styles.match(/\/\*(?:(?!\*\/).)*@source.*?\*\//s) ?? [""];
  const lines = comment.match(/@source "[^"]+";/g) ?? [];
  if (lines.length !== addOns.length)
    throw new Error("src/app.css shows no @source for each add-on");
  writeFileSync(file, styles.replace(comment, `$&\n${lines.join("\n")}`));

  await run("pnpm", ["run", "check"], app);
  const named = await builtStyles(app, run);
  for (const { file, rule } of addOns) {
    if (!rule.test(named)) throw new Error(`The styles of the add-on ${file} are not in the build`);
  }
  if (!named.includes(".ink-stat-card")) {
    throw new Error("The styles of a component that only an add-on uses are not in the build");
  }
}

function screen(className: string): string {
  return `import { StatCard } from "@ezolu/inkframe-react";
import type { ReactElement } from "react";

export function Screen(): ReactElement {
  return (
    <div className="${className}">
      <StatCard label="Seeds" value="12" />
    </div>
  );
}
`;
}

async function builtStyles(app: string, run: Run): Promise<string> {
  await run("pnpm", ["run", "build"], app);
  const files = globSync("dist/assets/*.css", { cwd: app });
  return files.map((path) => readFileSync(join(app, path), "utf8")).join("\n");
}
