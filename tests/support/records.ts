import { readFileSync } from "node:fs";
import type { GeneratedRecord, State, Step } from "../../examples/component-record.ts";
import type { View } from "./example.ts";

export const allRecords = JSON.parse(
  readFileSync(new URL("../../examples/generated/records.json", import.meta.url), "utf8"),
) as GeneratedRecord[];

/** The components this run is about: those that ONLY names, or every one. */
const only = process.env.ONLY?.split(",").filter(Boolean) ?? [];
export const records = allRecords.filter(({ name }) => only.length === 0 || only.includes(name));

export function recordOf(name: string): GeneratedRecord {
  const found = allRecords.find((record) => record.name === name);
  if (!found) throw new Error(`No record named ${name}`);
  return found;
}

/** One thing to look at: an example as it opens, or a state that takes steps to reach. */
export interface Look {
  name: string;
  view: View;
  steps: Step[];
}

export function looksOf(record: GeneratedRecord): Look[] {
  return [
    ...record.examples.map(({ id }) => ({ name: id, view: { example: id }, steps: [] })),
    ...reachedStates(record).map(({ name, example, size, do: steps }) => ({
      name,
      view: { example, size },
      steps,
    })),
  ];
}

/** The states that an example does not show from the start. */
export function reachedStates(record: GeneratedRecord): (State & { do: Step[] })[] {
  return record.states.flatMap((state) => (state.do ? [{ ...state, do: state.do }] : []));
}
