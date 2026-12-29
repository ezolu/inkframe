// Only this throwaway build includes the comparison. Keep it on the settings route,
// with its styles and scripts inline so it also opens directly from disk.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import config from "./vite.config.ts";

const { output } = await build({
  ...config,
  configFile: false,
  mode: "prototype",
  logLevel: "error",
  build: {
    write: false,
    assetsInlineLimit: Infinity,
    rolldownOptions: {
      input: "./index.html",
      output: { codeSplitting: false },
    },
  },
});
const page = output.find((file) => file.fileName === "index.html").source;
const script = output.find((file) => file.type === "chunk").code;
const styles = output.find((file) => file.fileName.endsWith(".css")).source;
const folder = resolve("dist/disclosure-prototype");
mkdirSync(folder, { recursive: true });
const file = resolve(folder, "index.html");
writeFileSync(
  file,
  page
    .replace(
      /<script type="module"[^>]*><\/script>/,
      () => `<script type="module">${script}</script>`,
    )
    .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${styles}</style>`),
);
console.log(`Open ${pathToFileURL(file).href}?variant=A`);
