import type { GeneratedRecord, Size, Step } from "../../examples/component-record.ts";
import { appearances, type Appearance, type View } from "./example.ts";
import { reachedStates } from "./records.ts";

/** One picture. Both versions are compared with it. */
export type Screenshot = { file: string; appearance: Appearance } & (
  | {
      /** The example in every language, with its usual text and with long text. */
      overview: { example: string; size: Size; fillsScreen: boolean };
    }
  | { state: { view: View; steps: Step[] } }
);

/** Every picture a component needs, from its record alone. */
export function screenshotsOf(record: GeneratedRecord): Screenshot[] {
  return appearances.flatMap((appearance) => [
    ...record.examples.flatMap(({ id, fillsScreen = false }) =>
      (["phone", "desktop"] as const).map((size) => ({
        file: `${id}-${size}-${appearance}.png`,
        appearance,
        overview: { example: id, size, fillsScreen },
      })),
    ),
    ...reachedStates(record).map(({ name, example, size, do: steps }) => ({
      file: `state-${name}-${appearance}.png`,
      appearance,
      state: { view: { example, size, appearance }, steps },
    })),
  ]);
}
