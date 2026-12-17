import { readdirSync, readFileSync } from "node:fs";

/**
 * One value everywhere, or one for each appearance. A timing also has the value
 * it takes for a person who asks for less motion.
 */
export type Token = { use: string } & (
  | { value: string; reduced?: string }
  | { light: string; dark: string }
);

/** One file of this folder: `color.json` is the group `color`. */
export interface TokenGroup {
  name: string;
  /** The Tailwind theme namespace its tokens join, or null where Tailwind has none. */
  tailwind: string | null;
  tokens: Record<string, Token>;
}

export function readTokens(folder = new URL("./", import.meta.url)): TokenGroup[] {
  const files = readdirSync(folder).filter((file) => file.endsWith(".json"));
  return files.toSorted().map((file) => {
    const { tailwind, tokens } = JSON.parse(
      readFileSync(new URL(file, folder), "utf8"),
    ) as TokenGroup;
    for (const [name, token] of Object.entries(tokens)) {
      const problem = problemWith(name, token);
      if (problem) throw new Error(`${file}: ${name} ${problem}`);
    }
    return { name: file.slice(0, -".json".length), tailwind, tokens };
  });
}

function problemWith(name: string, { use, ...values }: Token): string | undefined {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) return "is not in kebab-case";
  if (!use) return `has no "use"`;
  const keys = Object.keys(values).toSorted().join();
  if (!["value", "reduced,value", "dark,light"].includes(keys)) {
    return `needs "value", or "light" and "dark"`;
  }
  const wrong = Object.values(values).find((value) => !/^[^;{}\n]+$/.test(value));
  return wrong === undefined ? undefined : `has a value that is not CSS: ${wrong}`;
}
