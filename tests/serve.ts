// Serves the built examples, the files as they are: make examples PORT=4173
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("dist/site/", import.meta.url));
const port = Number(process.env.PORT || 4173);
const types: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  // normalize() takes out any "..", so nothing outside the site is served.
  const asked = join(site, normalize(decodeURIComponent(pathname)));
  const file = asked.endsWith("/") ? join(asked, "index.html") : asked;
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${port}/html/ and http://127.0.0.1:${port}/react/`);
});
