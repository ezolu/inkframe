import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { defineConfig, type Plugin } from "vite";

const resolve = createRequire(import.meta.url).resolve;

/** Puts InkFrame's small script in each page, so that a saved Light or Dark is there at once. */
function appearanceHead(): Plugin {
  const file = resolve("@ezolu/inkframe/appearance-head.js");
  return {
    name: "appearance-head",
    transformIndexHtml: () => [
      { tag: "script", children: readFileSync(file, "utf8"), injectTo: "head-prepend" },
    ],
  };
}

/**
 * What goes beside the pages: the metadata of the release and the list of releases
 * to choose from, which the pages read, the licence, and the licences of the
 * fonts and icons that the build put in assets/. A catalogue on its own offers its
 * own release alone; a site of several releases writes the list again.
 */
function releaseFiles(): Plugin {
  const metadata = resolve("@ezolu/inkframe/catalogue.json");
  const generated = dirname(metadata);
  const { inkframe } = JSON.parse(readFileSync(metadata, "utf8")) as { inkframe: string };
  const releases = `${JSON.stringify({ format: 1, releases: [inkframe] })}\n`;
  const makers = [
    "Icons drawn by Lucide",
    readFileSync(join(generated, "icons/LICENSE"), "utf8"),
    ...globSync("fonts/*/LICENSE", { cwd: generated }).flatMap((file) => [
      `The font ${basename(dirname(file))}`,
      readFileSync(join(generated, file), "utf8"),
    ]),
  ];
  const notice = "/*! Fonts and icons by others. Their licences are in assets/LICENSE. */\n";
  return {
    name: "release-files",
    configureServer(server) {
      server.middlewares.use("/catalogue.json", (_, response) => {
        response.setHeader("content-type", "application/json");
        response.end(readFileSync(metadata));
      });
      server.middlewares.use("/releases.json", (_, response) => {
        response.setHeader("content-type", "application/json");
        response.end(releases);
      });
    },
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === "asset" && file.fileName.endsWith(".css")) {
          file.source = notice + String(file.source);
        }
      }
      const emit = (fileName: string, source: string | Buffer) =>
        this.emitFile({ type: "asset", fileName, source });
      emit("catalogue.json", readFileSync(metadata));
      emit("releases.json", releases);
      emit("LICENSE.md", readFileSync(new URL("../../LICENSE.md", import.meta.url)));
      emit("assets/LICENSE", `${makers.join("\n\n")}\n`);
    },
  };
}

// The catalogue is plain files: index.html for every page, preview.html for each
// example in its own frame, where the window is that of the example alone, and
// screen.html for each screen that the theme builder shows a theme on.
export default defineConfig({
  base: "./",
  plugins: [appearanceHead(), releaseFiles()],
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
