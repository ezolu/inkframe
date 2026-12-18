// What the catalogue shows: the component records and the design tokens of the
// InkFrame in this checkout. Each page reads them from here alone, so that the
// catalogue of another release only has to give the same things.
import { tokens } from "@ezolu/inkframe/tokens";
import type { GeneratedRecord } from "../../../examples/component-record.ts";
import made from "../../../examples/generated/records.json";
import { version } from "../../../packages/core/package.json";

export type { GeneratedRecord };

/** The InkFrame these pages describe. */
export const release = version;

/** Every component, by name. "make generate" writes them from examples/components. */
export const records: GeneratedRecord[] = (made as unknown as GeneratedRecord[]).toSorted((a, b) =>
  a.name.localeCompare(b.name),
);

export function recordOf(name: string): GeneratedRecord | undefined {
  return records.find((record) => record.name === name);
}

export interface Token {
  name: string;
  property: string;
  light: string;
  dark: string;
}

/** The generated tokens, in groups by the first word of their names: color, space, font. */
export const tokenGroups: Map<string, Token[]> = Map.groupBy(
  Object.entries(tokens).map(([name, values]) => ({ name, ...values })),
  ({ name }) => name.split("-")[0]!,
);
