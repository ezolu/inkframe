// Read-only so retrying a delayed registry or edge never publishes twice.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

export async function eventually(check, pause = wait) {
  for (let attempt = 0; ; attempt++) {
    try {
      await check();
      return;
    } catch (error) {
      if (attempt >= 20) throw error;
      if (pause === wait) console.log(error.message, "Retrying in 30 seconds.");
      await pause(30000);
    }
  }
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(url + " returned " + response.status);
  return Buffer.from(await response.arrayBuffer());
}

async function matches(url, path) {
  let bytes = await download(url);
  if (path.endsWith(".html")) {
    // Cloudflare can add its analytics beacon immediately before </body>.
    bytes = Buffer.from(
      bytes
        .toString()
        .replace(
          /<script [^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js[^>]*><\/script>\n?(?=<\/body>)/g,
          "",
        ),
    );
  }
  if (!bytes.equals(readFileSync(path))) throw new Error(url + " differs from " + path);
  console.log("Verified", url);
}

export async function verifyDelivery() {
  const { releases } = JSON.parse(readFileSync("site/releases.json", "utf8"));
  const [version] = releases;
  const presentation = existsSync("site/current");
  const landing = presentation ? "current" : version;
  const site = "https://inkframe.ezolu.com/";
  const github = "https://github.com/ezolu/inkframe/releases/download/v" + version + "/";
  const checks = [];
  const compare = (url, file) => checks.push(eventually(() => matches(url, file)));
  if (!presentation) {
    for (const name of ["inkframe", "inkframe-react"]) {
      const base = "https://registry.npmjs.org/@ezolu/" + name;
      const file = name + "-" + version + ".tgz";
      compare(base + "/-/" + file, "release/ezolu-" + file);
      checks.push(
        eventually(async () => {
          const latest = JSON.parse((await download(base + "/latest")).toString());
          if (latest.version !== version || !latest.dist?.attestations?.provenance)
            throw new Error(name + " latest version or provenance is missing");
        }),
      );
    }
    for (const file of readdirSync("release")) compare(github + file, "release/" + file);
  }
  compare(site, "site/index.html");
  compare(site + "releases.json", "site/releases.json");
  compare(site + "catalogue.json", "site/catalogue.json");
  for (const folder of new Set([landing, ...releases.slice(0, 2)])) {
    if (presentation && folder === version) {
      checks.push(
        eventually(async () => {
          const query = "?component=progress";
          const url = site + version + "/" + query;
          const response = await fetch(url, {
            redirect: "manual",
            signal: AbortSignal.timeout(30000),
          });
          const location = response.headers.get("location");
          if (response.status !== 302 || new URL(location, url).href !== site + "current/" + query)
            throw new Error(url + " did not redirect to the current catalogue with its query");
        }),
      );
    } else compare(site + folder + "/", "site/" + folder + "/index.html");
    compare(site + folder + "/catalogue.json", "site/" + folder + "/catalogue.json");
  }
  await Promise.all(checks);
}
if (import.meta.main) await verifyDelivery();
