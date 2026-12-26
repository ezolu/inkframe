import type { GeneratedRecord } from "../../../examples/component-record.ts";
import type { Guide } from "./route.ts";

export function markdown(record: GeneratedRecord, release: string) {
  const sections = [
    `# ${record.name} · InkFrame ${release}`,
    record.use,
    ...(record.deprecations ?? []).map(
      (d) => `Deprecated since ${d.since}: ${d.api}. Use ${d.replacement}.`,
    ),
    ...record.examples.flatMap((e) => [
      "## " + e.shows,
      "~~~html\n" + e.html + "\n~~~",
      "~~~tsx\n" + e.react + "\n~~~",
    ]),
    ...Object.entries({
      Properties: record.properties.map((p) =>
        [p.name, p.type, p.default, p.use, p.html].filter(Boolean).join(" · "),
      ),
      Events: record.events.map((e) => [e.html, e.react, e.when].filter(Boolean).join(" · ")),
      "CSS variables": record.variables.map((v) => v.name + " · " + v.use),
      States: record.states.map((s) => s.name + " · " + s.means),
      Keyboard: record.keyboard.map((k) => k.keys + " · " + k.does),
      Accessibility: record.accessibility,
      "Recommended uses": record.recommended,
      "Common mistakes": record.mistakes,
    })
      .filter(([, lines]) => lines.length)
      .map(([name, lines]) => "## " + name + "\n\n" + lines.map((line) => "- " + line).join("\n")),
  ];
  return sections.join("\n\n") + "\n";
}

export function installCommand(release: string, react: boolean) {
  return (
    `npm install --save-exact @ezolu/inkframe@${release}` +
    (react ? ` @ezolu/inkframe-react@${release}` : "")
  );
}
export function starterCommand(release: string, lang: "html" | "react") {
  const folder = "inkframe-starter-" + lang;
  return (
    `tar -xzf ~/Downloads/${folder}-${release}.tar.gz\n` +
    (lang === "react"
      ? `cd ${folder}\npnpm install\npnpm run dev`
      : `python3 -m http.server 8000 --directory ${folder}`)
  );
}
export const guideCopy: Record<Guide, string> = {
  "getting-started":
    "Choose HTML for server-rendered pages or React for typed components. Both use the same stylesheet, local fonts and design tokens.",
  "getting-started/html":
    "Install the core package with npm or unpack the HTML archive in your public folder. Load inkframe/inkframe.css and use the HTML example. For interactive controls, include their local module scripts.",
  "getting-started/react":
    "Install both packages at the same version. Import the shared CSS once in your application, then render the example in a React component.",
  starters:
    "Start with a working sign-in, recovery and onboarding flow. Each starter includes a responsive application shell and English, Arabic and Urdu translations.",
  showcase:
    "Explore complete interface patterns. Try the controls and copy the tested examples in HTML or React.",
};
export const foundations = [
  [
    "Theming",
    "Choose your accent, fonts and logo in the theme builder. Save theme.json with your application and load theme.css after inkframe.css.",
  ],
  [
    "Dark mode",
    "Load appearance-head.js in the document head before first paint. Use the appearance switch to choose Light, Dark or System.",
  ],
  [
    "Language and direction",
    'Set lang and dir on the html element. For Urdu, use lang="ur" and dir="rtl". Try the long text option to check wrapping.',
  ],
  [
    "Accessibility",
    "Give every input a visible label. Test with the keyboard and follow each component’s guidance on focus, announcements and contrast.",
  ],
  [
    "Coding agents",
    "Give your agent the catalogue.json from the installed version. Ask it to start from a tested example and keep the markup, keyboard behaviour and accessibility labels intact.",
  ],
];
