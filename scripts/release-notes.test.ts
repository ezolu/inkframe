import { expect, test } from "vite-plus/test";
import { releaseNotes, deprecationNotes } from "./release-notes.ts";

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

test("a deprecation names its replacement in the release notes and published types", () => {
  const component = {
    name: "button",
    deprecations: [{ api: "Action", replacement: "Button", since: "1.1.0" }],
  };
  const types = "/** @deprecated Use Button. */\nexport declare const Action: typeof Button;";
  expect(deprecationNotes([component], () => types)).toContain("Action (since 1.1.0). Use Button.");
  expect(() =>
    deprecationNotes([component], () => types.replace("Use Button", "Use Link")),
  ).toThrow("Action");
});

test("every emitted deprecation requires a matching, versioned record and JSDoc", () => {
  const types = "/** @deprecated Use Button. */\nexport declare const Action: typeof Button;";
  const record = {
    name: "button",
    deprecations: [{ api: "Action", replacement: "Button", since: "1.1.0" }],
  };
  expect(() => deprecationNotes([{ name: "button" }], () => types)).toThrow("Action");
  expect(() => deprecationNotes([record], () => types.replace("/**", "/*"))).toThrow("Action");
  record.deprecations[0]!.since = "yesterday";
  expect(() => deprecationNotes([record], () => types)).toThrow("Action");
});
