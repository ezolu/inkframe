/** The notes of one version: its part of the changelog, under a heading of their own. */
export function releaseNotes(changelog: string, version: string): string {
  const parts = changelog.split(/^## /m).slice(1);
  const part = parts.find((text) => text.split("\n")[0]!.trim() === version);
  const notes = part?.slice(part.indexOf("\n")).trim();
  if (!notes) throw new Error(`CHANGELOG.md has no notes for ${version}, under "## ${version}"`);
  return `# InkFrame ${version}\n\n${notes}\n`;
}
