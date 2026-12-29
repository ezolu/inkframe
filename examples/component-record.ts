/**
 * One component, described once. The checks, the screenshots and the catalogue
 * all read this, so a component has no other list to join.
 *
 * It is written in examples/components/<name>/record.ts. "make generate" adds
 * what the folder already says (its name, the source of each example, the
 * custom properties its styles read) and writes every record to
 * examples/generated/records.json.
 */
export interface ComponentRecord {
  /** Browsing group and optional place at the front of the visual catalogue. */
  category?:
    | "Actions"
    | "Forms"
    | "Navigation"
    | "Layout"
    | "Data"
    | "Feedback"
    | "Overlays"
    | "Utilities"
    | "Content";
  featured?: number;
  /** The journey this example demonstrates in the showcase. */
  showcase?: string;
  deprecations?: { api: string; replacement: string; since: string }[];
  /** What it is for, in a sentence. */
  use: string;
  properties: Property[];
  events: ComponentEvent[];
  /**
   * The use of each custom property that this component alone has. The design
   * tokens its styles read are found, and described, without being named here.
   */
  variables?: Record<string, string>;
  /** What it can look like. Each is checked for contrast and has its screenshots. */
  states: State[];
  keyboard: KeyboardBehaviour[];
  pointer?: PointerBehaviour[];
  /** What a person who uses it must do for it to be accessible. */
  accessibility: string[];
  recommended: string[];
  mistakes: string[];
  /**
   * One for each pair of files: "example" is example.html and example.tsx, and
   * every component has it. "disabled" would be disabled.html and disabled.tsx.
   */
  examples: { example: Example } & Record<string, Example>;
  /** Every text of the examples, as written there, in the other languages. */
  text: Record<string, Translation>;
}

export interface Property {
  /** In React. */
  name: string;
  type: string;
  default?: string;
  use: string;
  /** How HTML says the same, if it can. */
  html?: string;
}

export interface ComponentEvent {
  when: string;
  html?: string;
  react?: string;
}

export interface Example {
  shows: string;
  /**
   * All that assistive technology is told, as Playwright writes it. Both
   * versions must give exactly this. A check that fails prints what it found.
   */
  tree: string;
  /** It takes the whole screen, as a page's layout does. */
  fillsScreen?: true;
}

interface Where {
  /** "example" if left out. */
  example?: string;
  /** "desktop" if left out. */
  size?: Size;
}

export interface State extends Where {
  /** In kebab-case. It names the screenshots. */
  name: string;
  means: string;
  /**
   * Which of the kinds that every component is looked at in it is. Left out, its
   * name says it, or its name's last word: "rest" is default, "invalid" is error,
   * "no-results" is empty. Give it when the name says another kind or none.
   */
  kind?: StateKind;
  /** How to bring it about. Left out when the example shows it from the start. */
  do?: Step[];
}

/** The kinds of state a reader looks for, in the order the catalogue shows them. */
export const stateKinds = [
  "default",
  "hover",
  "active",
  "focus",
  "disabled",
  "loading",
  "selected",
  "empty",
  "error",
  "success",
] as const;
export type StateKind = (typeof stateKinds)[number];

/** What the records call some kinds, in the words of their components. */
const otherWords: Record<string, StateKind> = {
  rest: "default",
  invalid: "error",
  "no-results": "empty",
};

function kindNamed(word: string): StateKind | undefined {
  return otherWords[word] ?? stateKinds.find((kind) => kind === word);
}

/**
 * A state's kind: the one it gives, or the one its name or its name's last word
 * says (docs/adr/0012-a-states-kind-is-read-from-its-name.md). None for the rest.
 */
export function kindOf(state: State): StateKind | undefined {
  return state.kind ?? kindNamed(state.name) ?? kindNamed(state.name.split("-").at(-1)!);
}

interface Behaviour extends Where {
  does: string;
  /** What comes before it, such as opening a menu. */
  after?: Step[];
  then: Outcome;
}

export interface KeyboardBehaviour extends Behaviour {
  /** As Playwright names them: "Tab", "Enter", "Shift+Tab". */
  keys: string;
  /** What has focus first. Left out, the page was just opened. */
  from?: Part;
}

export interface PointerBehaviour extends Behaviour {
  click: Part;
}

/** What a person notices. Every part given must hold. */
export interface Outcome {
  /** "nothing" when Tab has gone past all of it. */
  focus?: Part | "nothing";
  /** The DOM event that happens, once. */
  event?: string;
  /** Some of what assistive technology is told by then. */
  tree?: string;
}

/** Something on the page, as a screen reader names it. */
export interface Part {
  /** Use "summary" for a native details trigger, which has no equivalent ARIA role. */
  role: string;
  name: string;
}

export type Step =
  | { press: string }
  | { hover: Part }
  | { focus: Part }
  | { click: Part }
  /** Pressed and not let go. */
  | { hold: Part }
  | { fill: Part; with: string };

export interface Translation {
  ar: string;
  ur: string;
  /** As long as it may well get. At least one text of each component has it. */
  long?: Record<Language, string>;
}

export type Language = "en" | "ar" | "ur";
export type Size = "phone" | "desktop";

/** One record as records.json has it. */
export interface GeneratedRecord extends Omit<ComponentRecord, "examples" | "variables"> {
  name: string;
  variables: { name: string; use: string }[];
  examples: (Example & { id: string; html: string; react: string })[];
}
