// The kinds of state a reader looks for in every component, from a record's own
// names for its states (docs/adr/0012-a-states-kind-is-read-from-its-name.md).
import { type State, type StateKind, stateKinds } from "../../../examples/component-record.ts";

export { stateKinds, type StateKind };

/** What the records call some kinds, in the words of their components. */
const otherWords: Record<string, StateKind> = {
  rest: "default",
  invalid: "error",
  "no-results": "empty",
};

function kindNamed(word: string): StateKind | undefined {
  return otherWords[word] ?? stateKinds.find((kind) => kind === word);
}

export function kindOf(state: State): StateKind | undefined {
  return state.kind ?? kindNamed(state.name) ?? kindNamed(state.name.split("-").at(-1)!);
}

/** The states of each kind that applies, in the order of the kinds, and then those of none. */
export function statesByKind<T extends State>(
  states: readonly T[],
): { kind?: StateKind; states: T[] }[] {
  const byKind = Map.groupBy(states, kindOf);
  return [...stateKinds, undefined]
    .filter((kind) => byKind.has(kind))
    .map((kind) => ({ ...(kind && { kind }), states: byKind.get(kind)! }));
}
