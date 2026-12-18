// The React example app built again with another theme, as its maker would after
// downloading one: theme.json and theme.css in place of its own, then Vite.
import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import type { Page } from "@playwright/test";

const examples = fileURLToPath(new URL("../../examples/", import.meta.url));

/** What is used here of Vite's settings, which the tests do not depend on. */
interface Config {
  build?: Record<string, unknown>;
  [setting: string]: unknown;
}
type Log = (level: string, log: { code?: string }) => void;

export interface ThemeFiles {
  json: string;
  css: string;
}

/**
 * Builds one page of the React example with the theme given, in a folder outside the
 * clone, which the browser checks may only read. Returns that folder and its removal.
 */
export async function rebuiltReact(
  theme: ThemeFiles,
  page = "index",
): Promise<{ folder: string; remove: () => void }> {
  const work = mkdtempSync(join(tmpdir(), "inkframe-themed-"));
  const remove = () => rmSync(work, { recursive: true, force: true });
  try {
    for (const part of ["react", "app", "theme", "pages.ts", "vite.config.ts", "package.json"]) {
      cpSync(join(examples, part), join(work, part), { recursive: true });
    }
    symlinkSync(join(examples, "node_modules"), join(work, "node_modules"), "dir");
    writeFileSync(join(work, "theme/theme.json"), theme.json);
    writeFileSync(join(work, "theme/theme.css"), theme.css);
    // Vite, and the app's own settings, from the copy: as its maker has them.
    const vite = createRequire(join(examples, "package.json")).resolve("vite");
    const { build } = (await import(vite)) as { build: (config: Config) => Promise<unknown> };
    const { default: config } = (await import(join(work, "vite.config.ts"))) as {
      default: Config;
    };
    const folder = join(work, "dist/react");
    await build({
      ...config,
      configFile: false,
      root: join(work, "react"),
      cacheDir: join(work, "cache"),
      logLevel: "warn",
      build: {
        ...config.build,
        outDir: folder,
        rolldownOptions: {
          input: join(work, `react/${page}.html`),
          // Base UI marks its modules for React's servers, which the app has none of.
          onLog: (level: string, log: { code?: string }, handle: Log) => {
            if (log.code !== "MODULE_LEVEL_DIRECTIVE") handle(level, log);
          },
        },
      },
    });
    return { folder, remove };
  } catch (error) {
    remove();
    throw error;
  }
}

/** Serves the pages of a folder in place of the React example's. */
export async function serveReact(page: Page, folder: string): Promise<void> {
  await page.route(/\/react\/.+$/, (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname).replace(
      /^\/react\//,
      "",
    );
    return route.fulfill({ path: join(folder, path) });
  });
}
