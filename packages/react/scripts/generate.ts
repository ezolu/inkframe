// Writes the package's entry file from its components' folders, and the one that
// has an icon for each of packages/icons.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { licence, notice, readIcons } from "@ezolu/inkframe-icons";
import { componentsWith } from "../../../scripts/component-folders.ts";

const out = new URL("../src/generated/", import.meta.url);
const names = componentsWith("index.tsx", new URL("../src/components/", import.meta.url));
mkdirSync(new URL("icons/", out), { recursive: true });
writeFileSync(
  new URL("index.ts", out),
  names.map((name) => `export * from "../components/${name}/index.tsx";\n`).join(""),
);

// What the scripts in HTML use as well. It is no part of what an app is offered.
for (const shared of [
  "anchor.ts",
  "bar-chart.ts",
  "combobox.ts",
  "announce.ts",
  "date-picker.ts",
  "dates.ts",
  "input-value.ts",
  "menu-keys.ts",
  "overlay.ts",
  "press.ts",
  "radio-arrows.ts",
]) {
  copyFileSync(new URL(`../../core/src/${shared}`, import.meta.url), new URL(shared, out));
}

/** `arrow-down-0-1` is ArrowDown01Icon. */
const componentName = (name: string) =>
  `${name.replace(/(?:^|-)(.)/g, (_, first: string) => first.toUpperCase())}Icon`;

// Marked as pure, so that an app's build leaves out every icon the app does not use.
const icons = readIcons().map(
  ({ name, directional, shapes }) =>
    `export const ${componentName(name)}: Icon = /*#__PURE__*/ createIcon(${JSON.stringify(shapes)}${directional ? ", true" : ""});\n`,
);
writeFileSync(
  new URL("icons/index.ts", out),
  `/*! ${notice} */
import { createIcon, type Icon } from "../../components/icon/create-icon.tsx";

export type { Icon, IconProps } from "../../components/icon/create-icon.tsx";

${icons.join("")}`,
);
writeFileSync(new URL("icons/LICENSE", out), licence);

// The catalogue's metadata, the same file in both packages.
copyFileSync(
  new URL("../../core/src/generated/catalogue.json", import.meta.url),
  new URL("catalogue.json", out),
);
