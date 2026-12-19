// Serves the built examples, and the catalogue beside them, the files as they
// are: make examples PORT=4173
import { createReadStream, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { sampleReleases } from "./sample-releases.ts";

const types: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

/**
 * A server of the files of one folder, as they are. Each of the others is served
 * under its own name: { catalogue: folder } at /catalogue/.
 */
export function siteServer(site: string, others: Record<string, string> = {}): Server {
  return createServer((request, response) => {
    const { pathname, search } = new URL(request.url ?? "/", "http://localhost");
    let path: string;
    try {
      path = decodeURIComponent(pathname);
    } catch {
      response.writeHead(400).end(); // A lone % in an address that someone typed.
      return;
    }
    // normalize() takes out any "..", so nothing outside the site is served.
    const [, first = "", rest = ""] = /^\/([^/]*)(.*)$/.exec(normalize(path)) ?? [];
    const asked = Object.hasOwn(others, first)
      ? join(others[first]!, normalize(`/${rest}`))
      : join(site, normalize(path));
    const found = statSync(asked, { throwIfNoEntry: false });
    if (found?.isDirectory() && !pathname.endsWith("/")) {
      // With one slash at its start: two would name another site.
      const location = `${pathname.replace(/^\/+/, "/")}/${search}`;
      response.writeHead(308, { location }).end();
      return;
    }
    const file = found?.isDirectory() ? join(asked, "index.html") : asked;
    if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(response);
  });
}

if (import.meta.main) {
  const port = Number(process.env.PORT || 4173);
  // Built by make build, from this checkout.
  const catalogue = fileURLToPath(new URL("../apps/docs/dist/", import.meta.url));
  // Outside the clone, which the browser checks may only read, and taken away again.
  const aside = mkdtempSync(join(tmpdir(), "inkframe-releases-"));
  const releases = join(aside, "site");
  process.once("exit", () => rmSync(aside, { recursive: true, force: true }));
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => process.exit());
  if (existsSync(join(catalogue, "catalogue.json"))) sampleReleases(catalogue, releases);
  siteServer(fileURLToPath(new URL("dist/site/", import.meta.url)), {
    catalogue,
    // Two sample releases of it, to choose between.
    releases,
  }).listen(port, "127.0.0.1", () => {
    const at = `http://127.0.0.1:${port}`;
    console.log(`${at}/html/, ${at}/react/ and the catalogue at ${at}/catalogue/`);
    console.log(`Two sample releases of the catalogue, to choose between, at ${at}/releases/`);
  });
}
