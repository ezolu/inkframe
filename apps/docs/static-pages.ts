import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CatalogueMetadata } from "../../scripts/catalogue-metadata.ts";
import { directory, guides, queryOf, type Guide, type Route } from "./src/route.ts";
import {
  foundations,
  guideCopy,
  installCommand,
  markdown,
  starterCommand,
} from "./src/reference.ts";

const origin = "https://inkframe.ezolu.com/";
function escape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Build from the same records as the app. A directory can live under any release. */
export function staticPages(out: string) {
  const template = readFileSync(join(out, "index.html"), "utf8");
  const { components, tokens, inkframe } = JSON.parse(
    readFileSync(join(out, "catalogue.json"), "utf8"),
  ) as CatalogueMetadata;
  const urls: string[] = [];
  const intro = `Explore ${components.length} InkFrame components for HTML and React, with live examples, design tokens and a theme builder.`;
  const index = [
    `# InkFrame ${inkframe}`,
    intro,
    `[Release metadata](${origin}${inkframe}/catalogue.json)`,
  ];
  const full: string[] = [];
  function page(route: Route, name: string, description: string, content: string) {
    const slug = directory(route);
    const path = slug ? slug + "/" : "";
    const base = slug ? `<base href="${"../".repeat(slug.split("/").length)}">` : "";
    const data = slug ? ` data-route="${escape(queryOf(route))}"` : "";
    const title = escape(name + " · InkFrame");
    const canonical = origin + path;
    const folder = join(out, path);
    const body = `<noscript><h1>${escape(name)}</h1><p>${escape(description)}</p><a href="${path}index.md">Read the Markdown reference</a></noscript>`;
    const head = `<title>${title}</title>
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${canonical}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${escape(description)}">`;
    mkdirSync(folder, { recursive: true });
    writeFileSync(
      join(folder, "index.html"),
      template
        .replace('<html lang="en">', `<html lang="en"${data}>`)
        .replace("<head>", "<head>" + base)
        .replace("<title>InkFrame catalogue</title>", () => head)
        .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`),
    );
    writeFileSync(join(folder, "index.md"), content + "\n");
    urls.push(canonical);
    if (slug) {
      index.push(`- [${name}](${origin}${inkframe}/${path}index.md)`);
      full.push(content);
    }
  }
  for (const slug of Object.keys(guides) as Guide[]) {
    const copy = [`# ${guides[slug]}`, guideCopy[slug]];
    if (slug.startsWith("getting-started")) {
      if (slug.includes("/")) copy.push(installCommand(inkframe, slug.endsWith("react")));
      copy.push(...foundations.map(([title, text]) => `## ${title}\n\n${text}`));
    } else if (slug === "showcase") {
      copy.push(
        ...components
          .filter((r) => r.showcase)
          .map((r) => `- [${r.showcase}](${origin}${inkframe}/components/${r.name}/)`),
      );
    } else {
      copy.push(starterCommand(inkframe, "html"), starterCommand(inkframe, "react"));
      copy.push(`https://github.com/ezolu/inkframe/releases/tag/v${inkframe}`);
    }
    page({ page: "guide", slug }, guides[slug], guideCopy[slug], copy.join("\n\n"));
  }
  const theme = foundations[0]![1]!;
  page({ page: "theme" }, "Theme builder", theme, "# Theme builder\n\n" + theme);
  for (const group of new Set(tokens.map((t) => t.name.split("-")[0]!))) {
    const values = tokens.filter((t) => t.name.split("-")[0] === group);
    const title = group + " tokens";
    page(
      { page: "tokens", group },
      title,
      `Light and dark values of the InkFrame ${title}.`,
      [
        `# ${title}\n`,
        ...values.map((t) => `- ${t.property} · light ${t.light} · dark ${t.dark}`),
      ].join("\n"),
    );
  }
  for (const record of components) {
    page(
      { page: "component", name: record.name },
      record.name,
      record.use,
      markdown(record, inkframe),
    );
  }
  const summary = index.join("\n");
  page({ page: "home" }, "Component catalogue", intro, summary);
  writeFileSync(join(out, "llms.txt"), summary + "\n");
  writeFileSync(join(out, "llms-full.txt"), [summary, ...full].join("\n\n") + "\n");
  writeFileSync(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `<url><loc>${escape(url)}</loc></url>`).join("\n")}
</urlset>\n`,
  );
}
