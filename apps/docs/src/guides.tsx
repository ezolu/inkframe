import { CodeBlock, Heading, Stack } from "@ezolu/inkframe-react";
import { DownloadIcon, ArrowRightIcon } from "@ezolu/inkframe-react/icons";
import { useEffect } from "react";
import { records, release } from "./catalogue.ts";
import { type Guide, guides, addressOf } from "./route.ts";
import { catalogueTitle } from "./publication.ts";
import { ExamplePart } from "./example-part.tsx";
import { useConditions } from "./preview-settings.tsx";
import { guideCopy, installCommand, foundations, starterCommand } from "./reference.ts";
import { track } from "./metrics.tsx";

const download = `https://github.com/ezolu/inkframe/releases/download/v${release}/inkframe-`;
const languages = ["html", "react"] as const;
export function Starters() {
  return (
    <section className="starters">
      <h2>
        Start an app<em>.</em>
      </h2>
      <p>{guideCopy.starters}</p>
      <div className="actions">
        {languages.map((lang) => (
          <Download key={lang} lang={lang} />
        ))}
      </div>
    </section>
  );
}
function Download({ lang }: { lang: (typeof languages)[number] }) {
  return (
    <a
      className="outline"
      onClick={() => track("starter")}
      href={`${download}starter-${lang}-${release}.tar.gz`}
    >
      {lang === "html" ? "HTML" : "React"} starter <DownloadIcon />
    </a>
  );
}

function StarterGuide() {
  return (
    <>
      <div className="starter-grid">
        {languages.map((lang) => (
          <section key={lang}>
            <div className="eyebrow">
              v{release} / {lang}
            </div>
            <h2>{lang === "html" ? "Plain HTML" : "React + TypeScript"}</h2>
            <p>
              {lang === "html"
                ? "Serve the unpacked folder directly. Fonts, scripts and styles are included."
                : "Use Vite and Tailwind CSS with both InkFrame packages pinned to this release."}
            </p>
            <Download lang={lang} />
          </section>
        ))}
      </div>
      <section>
        <h2>Run it locally</h2>
        <p>
          From a new folder, run the commands for your download. Open <code>/sign-in.html</code> at
          the address the server prints.
        </p>
        <Stack gap={4}>
          {languages.map((lang) => (
            <CodeBlock key={lang} label={lang + " setup"} copyLabel={"Copy " + lang + " setup"}>
              {starterCommand(release, lang)}
            </CodeBlock>
          ))}
        </Stack>
      </section>
      <section>
        <h2>Make it your own</h2>
        <p>
          Explore the six screens with sample data, then replace the sample sign-in and connect your
          own backend. The starter README walks through the files to change.
        </p>
        <a className="outline" href={addressOf({ page: "theme" })}>
          Build your theme <ArrowRightIcon />
        </a>
      </section>
    </>
  );
}

export function GuidePage({ slug }: { slug: Guide }) {
  const [conditions, set] = useConditions();
  const react = slug === "getting-started/react";
  const first = records.find((r) => r.featured === 1);
  useEffect(() => {
    document.title = guides[slug] + " · " + catalogueTitle(location.origin);
  }, [slug]);
  return (
    <article className="guide">
      <Stack gap={6}>
        <Heading level={1}>{guides[slug]}</Heading>
        <p>{guideCopy[slug]}</p>
        {slug.startsWith("getting-started") && (
          <>
            <div className="actions">
              {languages.map((lang) => (
                <a
                  className="outline"
                  aria-current={slug.endsWith("/" + lang) ? "page" : undefined}
                  key={lang}
                  href={addressOf({ page: "guide", slug: `getting-started/${lang}` })}
                >
                  {lang === "html" ? "HTML" : "React"} <ArrowRightIcon />
                </a>
              ))}
            </div>
            {slug !== "getting-started" && (
              <>
                <div
                  onClickCapture={(e) => {
                    if ((e.target as Element).closest("button")) track("install");
                  }}
                >
                  <CodeBlock label="Installation" copyLabel="Copy install command">
                    {installCommand(release, react)}
                  </CodeBlock>
                </div>
                {!react && (
                  <a href={`${download}html-${release}.tar.gz`}>
                    Download the HTML archive without Node.js
                  </a>
                )}
                <Heading level={2}>Your first component</Heading>
                {first && (
                  <CodeBlock label="First component" copyLabel="Copy first component">
                    {(react
                      ? 'import "@ezolu/inkframe/inkframe.css";\n'
                      : '<link rel="stylesheet" href="inkframe/inkframe.css">\n') +
                      first.examples[0]![react ? "react" : "html"]}
                  </CodeBlock>
                )}
              </>
            )}
            <div className="foundations">
              {foundations.map(([title, copy]) => (
                <section key={title}>
                  <h2>{title}</h2>
                  <p>{copy}</p>
                </section>
              ))}
            </div>
            <div className="actions">
              <a className="outline" href={addressOf({ page: "theme" })}>
                Theme builder
              </a>
              <a className="outline" href="./catalogue.json">
                Catalogue JSON
              </a>
              <a className="outline" href="./llms.txt">
                Agent index
              </a>
            </div>
          </>
        )}
        {slug === "starters" ? (
          <StarterGuide />
        ) : slug === "showcase" ? (
          records
            .filter((r) => r.showcase)
            .map((r) => (
              <section key={r.name}>
                <Heading level={2}>{r.showcase}</Heading>
                <ExamplePart
                  name={r.name}
                  example={r.examples[0]!}
                  conditions={conditions}
                  onChange={set}
                />
              </section>
            ))
        ) : (
          <Starters />
        )}
      </Stack>
    </article>
  );
}
