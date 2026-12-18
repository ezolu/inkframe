// Serves the built examples, the files as they are: make examples PORT=4173
import { createReadStream, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const types: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

/** A server of the files of one folder, as they are. */
export function siteServer(site: string): Server {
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
    const asked = join(site, normalize(path));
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
  siteServer(fileURLToPath(new URL("dist/site/", import.meta.url))).listen(
    port,
    "127.0.0.1",
    () => {
      console.log(`http://127.0.0.1:${port}/html/ and http://127.0.0.1:${port}/react/`);
    },
  );
}
