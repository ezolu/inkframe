import type { GeneratedRecord } from "../examples/component-record.ts";

/** The notes of one version: its part of the changelog, under a heading of their own. */
export function releaseNotes(changelog: string, version: string): string {
  const parts = changelog.split(/^## /m).slice(1);
  const part = parts.find((text) => text.split("\n")[0]!.trim() === version);
  const notes = part?.slice(part.indexOf("\n")).trim();
  if (!notes) throw new Error(`CHANGELOG.md has no notes for ${version}, under "## ${version}"`);
  return `# InkFrame ${version}\n\n${notes}\n`;
}

/** Editors and release readers must see the same replacement as the catalogue. */
export function deprecationNotes(
  records: Pick<GeneratedRecord, "name" | "deprecations">[],
  declarations: (component: string) => string,
): string {
  const lines: string[] = [];
  for (const { name, deprecations } of records) {
    if (!deprecations?.length) continue;
    const source = declarations(name);
    for (const { api, replacement, since } of deprecations) {
      const message = `Use ${replacement}.`;
      // The tag belongs immediately above the property or export it describes.
      const tagged = source
        .split(`@deprecated ${message}`)
        .slice(1)
        .some(
          (after) =>
            /^\s*\*\/\s*(?:(?:export|declare|const|function|interface|type|readonly)\s+)*(\w+)/.exec(
              after,
            )?.[1] === api,
        );
      if (!replacement.trim() || !since.trim() || !tagged) {
        throw new Error(`${name}: ${api} needs @deprecated ${message} and a version`);
      }
      lines.push(`- ${name}: ${api} (since ${since}). ${message}`);
    }
  }
  return lines.length ? "\n## Deprecated\n\n" + lines.join("\n") + "\n" : "";
}
