import { track } from "./metrics.tsx";
import { accents, savedAccent } from "./palette.tsx";
import { catalogueTitle } from "./publication.ts";
// The theme builder: a designer tries an app's name, logo, accent and fonts on
// screens of a made-up app, in Light and in Dark, sees which colours are too close,
// and takes away the theme.json and theme.css that the app loads. All of it stays
// in this browser: a logo is read into the page, and nothing is uploaded.
import {
  Alert,
  Button,
  Code,
  Field,
  Grid,
  Heading,
  Input,
  Select,
  Stack,
  Text,
} from "@ezolu/inkframe-react";
import fontFaces from "@ezolu/inkframe/fonts.css?raw";
import { tokens } from "@ezolu/inkframe/tokens";
import { type Theme, themeCss, themeProblems } from "@ezolu/inkframe/theme";
import {
  type ChangeEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type Draft,
  draftOf,
  exported,
  previewed,
  saferAccents,
  screenAddress,
  screens,
  themeKey,
  themeOf,
  unclear,
  type Worn,
} from "./theme-builder.ts";
import { appearanceNames } from "./preview-address.ts";

/** Where the draft is kept while the tab is open, so that a reload keeps it. */
const draftKey = "ink-catalogue-theme-draft";
const empty: Draft = { name: "Your app", accent: "", logo: {}, fonts: {} };

/** The families InkFrame serves, but the one that only brings Arabic letters to the others. */
const families = [
  ...new Set([...fontFaces.matchAll(/font-family:\s*"([^"]+)"/g)].map(([, f]) => f!)),
]
  .filter((family) => family !== "Noto Sans Arabic")
  .toSorted();
/** InkFrame's families, and one of the app's own that a loaded theme names. */
const familiesWith = (chosen?: string) =>
  !chosen || chosen === "system" || families.includes(chosen) ? families : [...families, chosen];
const uses = { heading: "Headings", body: "Text", code: "Code" } as const;
const grounds = { light: "Logo for a light ground", dark: "Logo for a dark ground" } as const;
const notes = {
  light: "Alone, it is the logo on a dark ground too.",
  dark: "It needs one for a light ground.",
} as const;

function keptDraft(): Draft {
  const kept = sessionStorage.getItem(draftKey);
  const preset = savedAccent();
  return kept
    ? { ...empty, ...(JSON.parse(kept) as Draft) }
    : { ...empty, accent: preset === "coral" ? "" : accents[preset] };
}

export function ThemePage(): ReactElement {
  const [draft, setDraft] = useState(keptDraft);
  const [loadProblems, setLoadProblems] = useState<string[]>([]);
  const theme = useMemo(() => themeOf(draft), [draft]);
  const problems = useMemo(() => themeProblems(theme), [theme]);
  const right = problems.length === 0;
  const tooClose = useMemo(() => (right ? unclear(theme) : []), [right, theme]);
  /** What is wrong at any of the places in the theme that one field fills. */
  const problemAt = (...at: string[]) =>
    problems.find((problem) => at.includes(problem.at))?.message;
  // From the draft as it is then: a logo is read after its choice, when another may have come.
  const change = (part: Partial<Draft> | ((was: Draft) => Partial<Draft>)) =>
    setDraft((was) => ({ ...was, ...(typeof part === "function" ? part(was) : part) }));

  useEffect(() => {
    document.title = `Build a theme: ${catalogueTitle(location.origin)}`;
  }, []);
  useEffect(() => {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
  }, [draft]);

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Heading level={1}>Build a theme</Heading>
        <Text tone="muted">
          Try your app&apos;s name, logo, accent and fonts on its screens, in Light and in Dark.
          Then download the theme for your app. Everything you choose stays in this browser: nothing
          is uploaded.
        </Text>
      </Stack>
      <Grid className="catalogue-theme">
        <Stack gap={4} render={<section aria-labelledby="theme-choices" />}>
          <Heading level={2} size="section" id="theme-choices">
            Your theme
          </Heading>
          <Load
            onLoad={(text) => {
              const loaded = draftOf(text);
              if ("problems" in loaded) return setLoadProblems(loaded.problems);
              setLoadProblems([]);
              setDraft(loaded.draft);
            }}
          />
          {loadProblems.length > 0 && (
            <Alert status="error" title="That file is not a theme">
              <Lines lines={loadProblems} />
            </Alert>
          )}
          <Field label="App name" error={problemAt("name")}>
            <Input value={draft.name} onChange={(event) => change({ name: event.target.value })} />
          </Field>
          <Colour
            label="Accent"
            help="As #rrggbb. Empty, InkFrame's own."
            value={draft.accent}
            error={problemAt("accent", "accent.light")}
            onChange={(accent) => change({ accent })}
          />
          <Colour
            label="Accent in Dark"
            help="Empty, one is made from the accent."
            value={draft.darkAccent ?? ""}
            error={problemAt("accent.dark")}
            onChange={(darkAccent) => change({ darkAccent })}
          />
          {(["light", "dark"] as const).map((ground) => (
            <Logo
              key={ground}
              label={grounds[ground]}
              note={notes[ground]}
              value={draft.logo[ground]}
              error={ground === "light" ? problemAt("logo", "logo.light") : problemAt("logo.dark")}
              onChange={(logo) => change((was) => ({ logo: { ...was.logo, [ground]: logo } }))}
            />
          ))}
          {(Object.keys(uses) as (keyof typeof uses)[]).map((use) => (
            <Field key={use} label={`Font for ${uses[use].toLowerCase()}`}>
              <Select
                value={draft.fonts[use] ?? ""}
                onChange={({ target: { value } }) =>
                  change((was) => ({ fonts: { ...was.fonts, [use]: value } }))
                }
              >
                <option value="">InkFrame&apos;s own</option>
                <option value="system">The computer&apos;s own</option>
                {familiesWith(draft.fonts[use]).map((family) => (
                  <option key={family}>{family}</option>
                ))}
              </Select>
            </Field>
          ))}
          {tooClose.length > 0 && (
            <Alert
              status="error"
              title="Colours too close to be told apart"
              action={
                <Button onClick={() => change(saferAccents(theme))}>
                  Use the nearest clear accent
                </Button>
              }
            >
              <Lines lines={tooClose} />
            </Alert>
          )}
          <Export theme={theme} ready={right && tooClose.length === 0} />
        </Stack>
        <Preview theme={theme} right={right} />
      </Grid>
    </Stack>
  );
}

function Lines({ lines }: { lines: string[] }): ReactElement {
  return (
    <ul className="catalogue-lines" aria-label="Problems">
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

function Load({ onLoad }: { onLoad: (text: string) => void }): ReactElement {
  return (
    <Field label="Change a theme you have" help="Its theme.json. It is read here, not uploaded.">
      <Input
        type="file"
        accept=".json,application/json"
        onChange={async (event: ChangeEvent<HTMLInputElement>) => {
          const file = event.target.files?.[0];
          if (file) onLoad(await file.text());
        }}
      />
    </Field>
  );
}

function Colour(props: {
  label: string;
  help: string;
  value: string;
  error?: string;
  onChange: (colour: string) => void;
}): ReactElement {
  const { label, help, value, error, onChange } = props;
  return (
    <Stack direction="row" gap={2} align="end">
      <Field label={label} help={help} error={error} className="catalogue-grow">
        <Input value={value} onChange={(event) => onChange(event.target.value)} />
      </Field>
      <input
        type="color"
        aria-label={`Pick the ${label.toLowerCase()}`}
        className="catalogue-colour"
        value={/^#[\da-f]{6}$/i.test(value) ? value : tokens["color-primary"].light}
        onChange={(event) => onChange(event.target.value)}
      />
    </Stack>
  );
}

function Logo(props: {
  label: string;
  note?: string;
  value?: string;
  error?: string;
  onChange: (logo: string) => void;
}): ReactElement {
  const { label, note, value, error, onChange } = props;
  const chosen = useRef<HTMLInputElement>(null);
  const help: ReactNode =
    value && !value.startsWith("data:") ? (
      <>
        Now <Code>{value}</Code>, a file of the app. Choose it here to see it.
      </>
    ) : (
      `An image file. It is read here, not uploaded.${note ? ` ${note}` : ""}`
    );
  return (
    <Stack direction="row" gap={2} align="start">
      <Field label={label} help={help} error={error} className="catalogue-grow">
        <Input
          ref={chosen}
          type="file"
          accept="image/*"
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.addEventListener("load", () => onChange(reader.result as string));
            reader.readAsDataURL(file);
          }}
        />
      </Field>
      {value && (
        <Button
          variant="quiet"
          aria-label={`Take away the ${label.toLowerCase()}`}
          onClick={() => {
            if (chosen.current) chosen.current.value = "";
            onChange("");
          }}
        >
          Take away
        </Button>
      )}
    </Stack>
  );
}

function download(name: string, text: string, type: string): void {
  const address = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  track("theme");
  link.click();
  setTimeout(() => URL.revokeObjectURL(address), 1000);
}

function Export({ theme, ready }: { theme: Theme; ready: boolean }): ReactElement {
  return (
    <Stack gap={2} render={<section aria-labelledby="theme-export" />}>
      <Heading level={2} size="section" id="theme-export">
        Download
      </Heading>
      <Text tone="muted">
        {ready
          ? "Put both beside your app's other files. A React app makes theme.css from theme.json with inkframe-theme; an HTML app loads theme.css after InkFrame's styles."
          : "Your theme can be downloaded once nothing above is wrong."}
      </Text>
      <Stack direction="row" gap={2}>
        {(["theme.json", "theme.css"] as const).map((file) => (
          <Button
            key={file}
            disabled={!ready}
            onClick={() =>
              download(
                file,
                exported(theme)[file],
                file.endsWith("json") ? "application/json" : "text/css",
              )
            }
          >
            Download {file}
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}

function Preview({ theme, right }: { theme: Theme; right: boolean }): ReactElement {
  const frames = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // While its format is wrong, the frames keep the last theme that was right.
    if (!right) return;
    const worn: Worn = { name: theme.name, css: themeCss(previewed(theme)) };
    // Kept for a frame that loads later, and told to the frames there are.
    sessionStorage.setItem(themeKey, JSON.stringify(worn));
    for (const frame of frames.current?.querySelectorAll("iframe") ?? []) {
      frame.contentWindow?.postMessage(themeKey, location.origin);
    }
  }, [right, theme]);
  return (
    <Stack gap={4} render={<section aria-labelledby="theme-preview" />}>
      <Heading level={2} size="section" id="theme-preview">
        Preview
      </Heading>
      <div ref={frames} className="catalogue-theme-frames">
        {(Object.keys(screens) as (keyof typeof screens)[]).flatMap((screen) =>
          (["light", "dark"] as const).map((appearance) => (
            <iframe
              key={`${screen}-${appearance}`}
              title={`${screens[screen]}, in ${appearanceNames[appearance]}`}
              src={screenAddress(screen, appearance)}
              className="catalogue-preview"
              data-screen={screen}
            />
          )),
        )}
      </div>
    </Stack>
  );
}
