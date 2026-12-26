import { getAppearance, setAppearance } from "@ezolu/inkframe/appearance";
import { themeCss } from "@ezolu/inkframe/theme";
import { CheckIcon } from "@ezolu/inkframe-react/icons";
import { createContext, useContext, useState, type ReactNode } from "react";

export const accents = { coral: "#c4402f", violet: "#7041be", teal: "#08766b", blue: "#335db6" };
type Accent = keyof typeof accents;
const key = "ink-catalogue-accent";
export function savedAccent(): Accent {
  try {
    const stored = localStorage.getItem(key);
    if (stored && Object.hasOwn(accents, stored)) return stored as Accent;
  } catch {
    /* Storage is optional. */
  }
  return "coral";
}

function save(name: Accent) {
  try {
    localStorage.setItem(key, name);
  } catch {
    /* Keep the choice in memory. */
  }
}

// A landing page can pass a named preset without sharing storage. Never take
// over the separate appearance parameter of a component preview.
export function receivePreset() {
  const url = new URL(location.href);
  const name = url.searchParams.get("accent");
  const mode = url.searchParams.get("mode");
  if (!name || !Object.hasOwn(accents, name)) return;
  save(name as Accent);
  if (mode === "light" || mode === "dark") setAppearance(mode);
  url.searchParams.delete("accent");
  url.searchParams.delete("mode");
  history.replaceState(null, "", url);
}

const Palette = createContext({ accent: "coral" as Accent, change: save });
export function usePalette() {
  return useContext(Palette);
}
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [accent, set] = useState(savedAccent);
  function change(next: Accent) {
    set(next);
    save(next);
  }
  return (
    <Palette.Provider value={{ accent, change }}>
      <style>{paletteCss(accent)}</style>
      {children}
    </Palette.Provider>
  );
}
export function paletteCss(name: Accent) {
  return name === "coral" ? "" : themeCss({ name: "InkFrame", accent: accents[name] });
}
export function Swatches() {
  const { accent, change } = usePalette();
  return (
    <div className="swatches" role="radiogroup" aria-label="Accent colour">
      {(Object.keys(accents) as Accent[]).map((name) => (
        <button
          type="button"
          key={name}
          role="radio"
          aria-checked={accent === name}
          tabIndex={accent === name ? 0 : -1}
          onKeyDown={(event) => {
            const keys = Object.keys(accents) as Accent[];
            const delta = ["ArrowRight", "ArrowDown"].includes(event.key)
              ? 1
              : ["ArrowLeft", "ArrowUp"].includes(event.key)
                ? -1
                : 0;
            if (!delta) return;
            event.preventDefault();
            const next = (keys.indexOf(name) + delta + keys.length) % keys.length;
            change(keys[next]!);
            event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
          }}
          aria-label={name}
          title={name}
          onClick={() => change(name)}
        >
          <span style={{ background: accents[name] }}>{accent === name && <CheckIcon />}</span>
        </button>
      ))}
    </div>
  );
}
export function resetAppearance() {
  if (getAppearance() !== "system") setAppearance("system");
}
