// Writes dist/, all that the package ships: the styles whole and one component
// at a time, the fonts, the icons, and the scripts and token definitions as JavaScript with types.
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { componentsWith } from "../../../scripts/component-folders.ts";
import { inLayer } from "./layers.ts";

const source = new URL("../src/", import.meta.url);
const dist = new URL("../dist/", import.meta.url);
rmSync(dist, { recursive: true, force: true });
execFileSync("tsc", ["-p", "tsconfig.build.json"], {
  cwd: fileURLToPath(new URL("../", import.meta.url)),
  stdio: "inherit",
});

for (const file of ["inkframe.css", "base.css", "tokens.css", "fonts.css", "tailwind.css"]) {
  copyFileSync(new URL(`generated/${file}`, source), new URL(file, dist));
}
for (const folder of ["fonts/", "icons/"]) {
  cpSync(new URL(`generated/${folder}`, source), new URL(folder, dist), { recursive: true });
}
for (const file of ["appearance-head.js", "generated/catalogue.json"]) {
  copyFileSync(new URL(file, source), new URL(file.replace("generated/", ""), dist));
}
for (const name of componentsWith("style.css", new URL("components/", source))) {
  const css = readFileSync(new URL(`components/${name}/style.css`, source), "utf8");
  mkdirSync(new URL(`components/${name}/`, dist), { recursive: true });
  writeFileSync(new URL(`components/${name}/style.css`, dist), inLayer("components", css));
}
