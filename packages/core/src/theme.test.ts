import { expect, test } from "vite-plus/test";
import { tokens } from "./generated/tokens.ts";
import { contrastProblems, type Theme, themeColors, themeCss, themeProblems } from "./theme.ts";

const named = (theme: Partial<Theme>): Theme => ({ name: "Tansy Lane", ...theme });
const messages = (value: unknown) => themeProblems(value).map(({ at, message }) => [at, message]);

test("a theme needs a name alone, and then looks as InkFrame does", () => {
  expect(themeProblems({ name: "Tansy Lane" })).toEqual([]);
  expect(themeCss({ name: "Tansy Lane" })).not.toContain("--ink-");
});

test("a theme may set everything", () => {
  const theme = {
    name: "Tansy Lane",
    logo: { light: "logo.svg", dark: "data:image/svg+xml;base64,PHN2Zy8+" },
    accent: { light: "#0f766e", dark: "#2DD4BF" },
    fonts: { heading: "Fraunces 72pt", body: "system", code: "JetBrains Mono" },
  };

  expect(themeProblems(theme)).toEqual([]);
});

test.each([
  ["no object", "Tansy Lane", "", /object/],
  ["a list", [], "", /object/],
  ["no name", {}, "name", /name/],
  ["an empty name", { name: "  " }, "name", /name/],
  ["a field nobody knows", { name: "x", colour: "#112233" }, "colour", /name, logo, accent, fonts/],
  ["an accent by name", { name: "x", accent: "teal" }, "accent", /#rrggbb/],
  ["a short accent", { name: "x", accent: "#0aa" }, "accent", /#rrggbb/],
  ["half an accent", { name: "x", accent: { light: "#0f766e" } }, "accent.dark", /#rrggbb/],
  ["an empty logo", { name: "x", logo: "" }, "logo", /file/],
  ["a logo from a third party", { name: "x", logo: "https://cdn.test/a.svg" }, "logo", /itself/],
  ["a logo from any scheme", { name: "x", logo: "//cdn.test/a.svg" }, "logo", /itself/],
  ["data that is no image", { name: "x", logo: "data:text/html,hi" }, "logo", /itself/],
  [
    "a logo that ends its line",
    { name: "x", logo: "a.png\r} body{display:none} .x{" },
    "logo",
    /control/,
  ],
  ["a logo that ends its page", { name: "x", logo: "a.png\f} .x{" }, "logo", /control/],
  ["a tab in a logo's slashes", { name: "x", logo: "/\t/cdn.test/a.svg" }, "logo", /control/],
  ["a tab in a logo's scheme", { name: "x", logo: "ht\ttps://cdn.test/a.svg" }, "logo", /control/],
  [
    "a control character before a logo",
    { name: "x", logo: "\u0001https://cdn.test/a.svg" },
    "logo",
    /control/,
  ],
  ["a new line in a logo's slashes", { name: "x", logo: "/\n/cdn.test/a.svg" }, "logo", /control/],
  [
    "a font for nothing",
    { name: "x", fonts: { title: "A" } },
    "fonts.title",
    /heading, body, code/,
  ],
  ["a stack of fonts", { name: "x", fonts: { body: "A, serif" } }, "fonts.body", /one family/],
])("a theme with %s is refused, saying where", (_, value, at, message) => {
  const problems = themeProblems(value);

  expect(problems.map((problem) => problem.at)).toEqual([at]);
  expect(problems[0]!.message).toMatch(message);
  expect(() => themeCss(value as Theme)).toThrow(message);
});

test("every problem is reported at once", () => {
  expect(messages({ accent: "red", fonts: { body: 3 } }).map(([at]) => at)).toEqual([
    "name",
    "accent",
    "fonts.body",
  ]);
});

const accents = {
  coral: "#c4402f",
  "bright coral": "#e65343",
  indigo: "#4f46e5",
  teal: "#0f766e",
  black: "#000000",
  navy: "#0b1f4b",
  green: "#15803d",
  grey: "#6b6b6b",
};

test.each(Object.entries(accents))("%s passes every contrast target", (_, accent) => {
  expect(contrastProblems(named({ accent }))).toEqual([]);
});

test("the accent is the main action in light, and its hue stays in dark", () => {
  const { light, dark } = themeColors(named({ accent: "#4F46E5" }));

  expect(light.primary).toBe("#4f46e5");
  expect(light["primary-foreground"]).toBe("#ffffff");
  expect(dark["primary-foreground"]).toBe("#151513");
  // Still a blue: most of it by far.
  const [red, green, blue] = [1, 3, 5].map((at) => parseInt(dark.primary!.slice(at, at + 2), 16));
  expect(blue! - Math.max(red!, green!)).toBeGreaterThan(80);
});

test("each state of the main action can be told from the one before", () => {
  for (const accent of Object.values(accents)) {
    for (const colours of Object.values(themeColors(named({ accent })))) {
      const states = ["primary", "primary-hover", "primary-active"].map((name) => colours[name]);
      expect(new Set(states).size, accent).toBe(3);
    }
  }
});

test("whatever the accent, only the accent itself can be unclear", () => {
  const parts = ["00", "33", "66", "99", "cc", "ff"];
  const every = parts.flatMap((r) => parts.flatMap((g) => parts.map((b) => `#${r}${g}${b}`)));
  const one = every.flatMap((accent) => contrastProblems(named({ accent })));
  const pair = every.flatMap((dark) =>
    contrastProblems(named({ accent: { light: "#0f766e", dark } })),
  );
  const fronts = (problems: typeof one) =>
    new Set(problems.map(({ appearance, front }) => `${appearance}: ${front}`));

  expect(fronts(one)).toEqual(new Set(["light: primary", "light: primary-foreground"]));
  expect(fronts(pair)).toEqual(
    new Set([
      "light: sidebar-primary",
      "light: sidebar-primary-foreground",
      "dark: primary",
      "dark: primary-foreground",
      "dark: sidebar-primary",
      "dark: sidebar-primary-foreground",
    ]),
  );
});

// Worked out apart from this code, from the formula in WCAG 2.2.
test("an unsafe accent is used as it is, and each failing pair is named", () => {
  const problems = contrastProblems(named({ accent: "#facc15" }));

  expect(problems.every(({ appearance, target }) => appearance === "light" && target === 3)).toBe(
    true,
  );
  expect(problems.map(({ front, back }) => `${front} on ${back}`)).toEqual([
    "primary on background",
    "primary on card",
    "primary on popover",
    "primary on muted",
    "primary on accent",
  ]);
  expect(problems[1]!.ratio).toBeCloseTo(1.53, 2);
});

test("an accent that no label is clear on says so", () => {
  expect(contrastProblems(named({ accent: "#d9483b" }))).toEqual([
    expect.objectContaining({ front: "primary-foreground", back: "primary", target: 4.5 }),
  ]);
});

test("an accent chosen for dark is held to its contrast there and on the ink", () => {
  const problems = contrastProblems(named({ accent: { light: "#4f46e5", dark: "#312e81" } }));

  expect(problems).toContainEqual(
    expect.objectContaining({ appearance: "dark", front: "primary", back: "background" }),
  );
  expect(problems).toContainEqual(
    expect.objectContaining({ appearance: "light", front: "sidebar-primary", back: "sidebar" }),
  );
});

test("an accent changes its own colours and no others", () => {
  const { light, dark } = themeColors(named({ accent: "#0f766e" }));
  const names = [
    "primary",
    "primary-hover",
    "primary-active",
    "primary-foreground",
    "primary-soft",
    "primary-soft-foreground",
    "link",
    "link-hover",
    "ring",
    "sidebar-primary",
    "sidebar-primary-foreground",
    "sidebar-ring",
  ];

  expect(Object.keys(light).toSorted()).toEqual(names.toSorted());
  expect(Object.keys(dark).toSorted()).toEqual(names.toSorted());
  for (const name of names) expect(Object.keys(tokens)).toContain(`color-${name}`);

  const css = themeCss(named({ accent: "#0f766e" }));
  expect(css).not.toMatch(/--ink-color-(?:success|warning|error|information|destructive)/);
});

test("the styles follow the system until Light or Dark is chosen", () => {
  const css = themeCss(named({ accent: { light: "#0f766e", dark: "#2dd4bf" } }));
  const [, light, bySystem, byChoice] = css.split("\n\n");

  expect(light).toMatch(/^:root \{[^}]*--ink-color-primary: #0f766e;/);
  expect(bySystem).toContain("@media (prefers-color-scheme: dark)");
  expect(bySystem).toContain("--ink-color-primary: #2dd4bf;");
  expect(byChoice).toMatch(/^:root\[data-ink-appearance="dark"\] \{[^}]*primary: #2dd4bf;/);
});

test("fonts are the app's own before the system's", () => {
  const css = themeCss(
    named({ fonts: { heading: "Fraunces", body: "system", code: "Fira Code" } }),
  );

  expect(css).toContain(
    '--ink-font-heading: "Fraunces", "Noto Sans Arabic", system-ui, sans-serif;',
  );
  expect(css).toContain("--ink-font-body: system-ui, sans-serif;");
  expect(css).toContain(
    '--ink-font-code: "Fira Code", "Noto Sans Arabic", ui-monospace, monospace;',
  );
});

test("a logo's address cannot end its declaration, or the page's style element", () => {
  const css = themeCss(named({ logo: 'a"); } </style><b x="\\.svg' }));

  expect(css).toContain(
    String.raw`url("a\22 ); } \3c /style><b x=\22 \5c .svg")`.replace("<b", String.raw`\3c b`),
  );
});

test("the ink has the logo for dark surfaces, in Light too", () => {
  const css = themeCss(named({ logo: { light: "logo.svg", dark: "logo-dark.svg" } }));
  const onInk = css.split("\n\n").at(-1);

  expect(onInk).toContain(
    ":root :is(.ink-sidebar, .ink-top-bar, .ink-top-navigation) .ink-app-name-logo {",
  );
  expect(onInk).toContain('url("logo-dark.svg")');
  expect(themeCss(named({ logo: "logo.svg" }))).not.toContain(".ink-sidebar");
});
