import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

/**
 * Puts InkFrame's small script in each page, so that a saved Light or Dark is there
 * at once. The catalogue's pages take it from here too.
 */
export function appearanceHead(): Plugin {
  const file = createRequire(import.meta.url).resolve("@ezolu/inkframe/appearance-head.js");
  return {
    name: "appearance-head",
    transformIndexHtml: () => [
      { tag: "script", children: readFileSync(file, "utf8"), injectTo: "head-prepend" },
    ],
  };
}

// The React app as its own developer would set it up: with Vite, and not with
// the tools of this repo, since it is also built away from here.
export default defineConfig({
  root: "react",
  base: "./",
  plugins: [appearanceHead(), tailwindcss()],
  build: {
    outDir: "../dist/react",
    emptyOutDir: true,
    rolldownOptions: {
      input: ["index", "sign-in", "recover", "welcome", "beds", "members", "plan", "component"].map(
        (page) => `./${page}.html`,
      ),
    },
  },
});
