import { expect, test } from "vite-plus/test";
import { releaseNotes } from "./release-notes.ts";

const changelog = `# Changes

What changed for an app.

## 0.2.0

Tabs.

### Fixed

- The focus ring.

## 0.1.0

The first button.
`;

test("the notes of a version are its part of the changelog", () => {
  expect(releaseNotes(changelog, "0.2.0")).toBe(
    "# InkFrame 0.2.0\n\nTabs.\n\n### Fixed\n\n- The focus ring.\n",
  );
  expect(releaseNotes(changelog, "0.1.0")).toBe("# InkFrame 0.1.0\n\nThe first button.\n");
});

test.each(["0.3.0", "0.1", "0.2.0-beta.1"])(
  "a version with no part has no notes: %s",
  (version) => {
    expect(() => releaseNotes(changelog, version)).toThrow(`no notes for ${version}`);
  },
);

test("an empty part is no notes", () => {
  expect(() => releaseNotes("## 0.2.0\n\n## 0.1.0\n\nOne.\n", "0.2.0")).toThrow("no notes");
});
