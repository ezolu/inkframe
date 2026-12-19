import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

/** Puts InkFrame's small script in each page, so that a saved Light or Dark is there at once. */
function appearanceHead(): Plugin {
  const file = createRequire(import.meta.url).resolve("@ezolu/inkframe/appearance-head.js");
  return {
    name: "appearance-head",
    transformIndexHtml: () => [
      { tag: "script", children: readFileSync(file, "utf8"), injectTo: "head-prepend" },
    ],
  };
}

/** Every page is an HTML file in this folder, so a new one is built as soon as it is there. */
const pages = readdirSync(import.meta.dirname).filter((file) => file.endsWith(".html"));

export default defineConfig({
  // So that the built pages work in any folder of a server.
  base: "./",
  plugins: [appearanceHead(), tailwindcss()],
  build: { rolldownOptions: { input: pages } },
});
