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
    const source = declarations(name);
    const notices = new Map<string, string>();
    for (const match of source.matchAll(/\/\*\*[\s\S]*?\*\//g)) {
      const comment = match[0];
      if (!comment.includes("@deprecated")) continue;
      const following = source.slice(match.index + comment.length);
      const api = /^\s*(?:(?:export|declare|const|function|interface|type|readonly)\s+)*(\w+)/.exec(
        following,
      )?.[1];
      const message = /@deprecated\s+(Use [^\n]+?\.)\s*(?:\*\s*)?\*\/$/.exec(comment)?.[1];
      if (!api || !message || notices.has(api))
        throw new Error(name + ": invalid @deprecated declaration for " + api);
      notices.set(api, message);
    }
    for (const { api, replacement, since } of deprecations ?? []) {
      const message = `Use ${replacement}.`;
      if (
        !replacement.trim() ||
        !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(since) ||
        notices.get(api) !== message
      ) {
        throw new Error(`${name}: ${api} needs @deprecated ${message} and a version`);
      }
      notices.delete(api);
      lines.push(`- ${name}: ${api} (since ${since}). ${message}`);
    }
    if (notices.size)
      throw new Error(`${name}: missing record for ${[...notices.keys()].join(", ")}`);
  }
  return lines.length ? "\n## Deprecated\n\n" + lines.join("\n") + "\n" : "";
}
