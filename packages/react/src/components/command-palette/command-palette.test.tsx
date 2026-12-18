import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { CommandPalette } from "./index.tsx";

const commands = [
  { value: "new-bed", label: "New bed" },
  { value: "sow", label: "Sow seeds" },
];

test("a button opens it, which shows its shortcut, and its commands are the product's", () => {
  const html = renderToStaticMarkup(
    <CommandPalette
      label="Commands"
      searchLabel="Search commands"
      commands={commands}
      onCommand={() => {}}
    />,
  );
  expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*aria-keyshortcuts="Control\+K"/);
  expect(html).toMatch(
    /<dialog[^>]*aria-label="Commands"[^>]*class="ink-dialog ink-command-palette"/,
  );
  expect(html).toContain('<option value="new-bed" label="New bed"></option>');
  expect(html).toMatch(/<input[^>]*aria-label="Search commands"/);
});

test("its shortcut can be turned off", () => {
  const html = renderToStaticMarkup(
    <CommandPalette
      label="Commands"
      searchLabel="Search"
      commands={commands}
      shortcut={false}
      onCommand={() => {}}
    />,
  );
  expect(html).not.toContain("aria-keyshortcuts");
  expect(html).not.toContain("ink-command-palette-shortcut");
});
