// Included only in the throwaway build.
import { useEffect, useState } from "react";

const names = { A: "List", B: "Cards", C: "Table" };
export type Variant = keyof typeof names;

export function PrototypeSwitcher({
  variant,
  change,
  language,
  dark,
  locked,
  reveal,
}: {
  variant: Variant;
  change: (key: string, value: string) => void;
  language: string;
  dark: boolean;
  locked: boolean;
  reveal: boolean;
}) {
  const [options, setOptions] = useState(false);
  function move(step: number) {
    const keys = Object.keys(names);
    change("variant", keys[(keys.indexOf(variant) + step + keys.length) % keys.length]!);
  }

  useEffect(() => {
    function cycle(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest("input,textarea,select,.ink-table-scroll"))
      )
        return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    }
    window.addEventListener("keydown", cycle);
    return () => window.removeEventListener("keydown", cycle);
  });

  return (
    <aside className="prototype-switcher" lang="en" dir="ltr" aria-label="Prototype">
      <div>
        <button aria-label="Previous variant" onClick={() => move(-1)}>
          ←
        </button>
        <span aria-live="polite">
          <small>Prototype</small>
          {variant} · {names[variant]}
        </span>
        <button aria-label="Next variant" onClick={() => move(1)}>
          →
        </button>
        <button
          className="prototype-options"
          aria-expanded={options}
          aria-controls="options"
          onClick={() => setOptions(!options)}
        >
          Options
        </button>
      </div>
      <div id="options" data-open={options}>
        <label title="Show the extra words that a screen reader hears">
          <input
            type="checkbox"
            checked={reveal}
            onChange={() => change("reveal", reveal ? "" : "1")}
          />
          Hidden text
        </label>
        <select
          aria-label="Language and direction"
          value={language}
          onChange={(e) => change("lang", e.target.value)}
        >
          <option value="en">EN · LTR</option>
          <option value="ar">AR · RTL</option>
          <option value="ur">UR · RTL</option>
        </select>
        <label>
          <input
            type="checkbox"
            checked={dark}
            onChange={() => change("theme", dark ? "light" : "dark")}
          />{" "}
          Dark
        </label>
        <label>
          <input
            type="checkbox"
            checked={locked}
            onChange={() => change("locked", locked ? "" : "1")}
          />{" "}
          Disable form
        </label>
      </div>
    </aside>
  );
}
