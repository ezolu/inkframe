// Writes the package's entry file from its components' folders.
import { mkdirSync, writeFileSync } from "node:fs";
import { componentsWith } from "../../../scripts/component-folders.ts";

const out = new URL("../src/generated/", import.meta.url);
const names = componentsWith("index.tsx", new URL("../src/components/", import.meta.url));
mkdirSync(out, { recursive: true });
writeFileSync(
  new URL("index.ts", out),
  names.map((name) => `export * from "../components/${name}/index.tsx";\n`).join(""),
);
