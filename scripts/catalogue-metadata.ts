// The catalogue's metadata: every component and every design token of one
// release, in one file that ships in each part of it. docs/catalogue-metadata.md
// describes the format. Nothing of Node.js goes in here: the catalogue reads it too.
import { type GeneratedRecord, kindOf } from "../examples/component-record.ts";

/** Its name, in each part of a release. */
export const metadataFile = "catalogue.json";
/** Raised when a tool that reads the file would have to read it differently. */
export const metadataFormat = 1;

export interface CatalogueMetadata {
  format: typeof metadataFormat;
  /** The version of InkFrame it describes. */
  inkframe: string;
  /** Every component, by name. */
  components: GeneratedRecord[];
  /** Every design token, as `@ezolu/inkframe/tokens` has them. */
  tokens: Token[];
}

export interface Token {
  name: string;
  /** Its CSS custom property. */
  property: string;
  light: string;
  dark: string;
}

type Tokens = Record<string, Omit<Token, "name">>;

export function catalogueMetadata(
  version: string,
  records: GeneratedRecord[],
  tokens: Tokens,
): CatalogueMetadata {
  return {
    format: metadataFormat,
    inkframe: version,
    components: records
      .toSorted((a, b) => a.name.localeCompare(b.name))
      .map((record) => ({
        ...record,
        ...(record.states && { states: record.states.map(kinded) }),
      })),
    tokens: Object.entries(tokens).map(([name, values]) => ({ name, ...values })),
  };
}

/** A state with its kind written in, so that a reader need not work it out from its name. */
function kinded(state: GeneratedRecord["states"][number]): GeneratedRecord["states"][number] {
  const kind = kindOf(state);
  return kind ? { ...state, kind } : state;
}

/** What keeps the text of a metadata file from describing this version. */
export function metadataProblems(text: string, version: string): string[] {
  let read: Partial<CatalogueMetadata>;
  try {
    read = JSON.parse(text) as Partial<CatalogueMetadata>;
  } catch {
    return ["Not JSON"];
  }
  if (read.format !== metadataFormat) return [`Format ${read.format}, not ${metadataFormat}`];
  if (read.inkframe !== version) return [`Describes ${read.inkframe}, not ${version}`];
  return [];
}
