import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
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

// The catalogue is plain files: index.html for every page, preview.html for each
// example in its own frame, where the window is that of the example alone, and
// screen.html for each screen that the theme builder shows a theme on.
export default defineConfig({
  base: "./",
  plugins: [appearanceHead()],
  server: { port: 4174, strictPort: true },
  preview: { port: 4174 },
  build: {
    target: "es2023",
    // Every record and every icon, for a site that is read on this computer.
    chunkSizeWarningLimit: 1024,
    rolldownOptions: {
      input: ["index.html", "preview.html", "screen.html"],
      // Base UI marks its modules for React's servers, which a static site has none of.
      onLog: (level, log, handle) => {
        if (log.code !== "MODULE_LEVEL_DIRECTIVE") handle(level, log);
      },
    },
  },
});
