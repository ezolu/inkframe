// What a preview shows, as its frame's address says it. The page and the frame
// both read it from here.

export const versions = ["html", "react"] as const;
export type Version = (typeof versions)[number];

export interface Shown {
  /** The component. */
  name: string;
  /** The pair of files: "example" is example.html and example.tsx. */
  example: string;
  version: Version;
}

export function previewAddress({ name, example, version }: Shown): string {
  return `preview.html?${new URLSearchParams({ name, example, version })}`;
}

export function shownBy(search: string): Shown {
  const asked = new URLSearchParams(search);
  return {
    name: asked.get("name") ?? "",
    example: asked.get("example") ?? "example",
    version: asked.get("version") === "react" ? "react" : "html",
  };
}

/**
 * Where an example that the reader has changed waits for its frame, in this tab
 * alone. Without it, the frame shows the example as it was tested.
 */
export function editedKey({ name, example, version }: Shown): string {
  return `ink-catalogue-edited:${name}/${example}.${version}`;
}
