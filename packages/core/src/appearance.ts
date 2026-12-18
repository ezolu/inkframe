export type Appearance = "light" | "dark" | "system";

// The page's html element holds the choice, and the styles read it there. In
// System it holds nothing, and they follow the system by themselves.
// appearance-head.js puts a saved choice back.
const key = "ink-appearance";
const attribute = "data-ink-appearance";

/** What the person has chosen: System until they choose. */
export function getAppearance(): Appearance {
  const chosen = document.documentElement.getAttribute(attribute);
  return chosen === "light" || chosen === "dark" ? chosen : "system";
}

/** Applies a choice at once and keeps it for later visits. System removes it. */
export function setAppearance(appearance: Appearance): void {
  const page = document.documentElement;
  if (appearance === "system") page.removeAttribute(attribute);
  else page.setAttribute(attribute, appearance);
  try {
    if (appearance === "system") localStorage.removeItem(key);
    else localStorage.setItem(key, appearance);
  } catch {
    // Where nothing may be stored, the choice lasts as long as the page.
  }
}

/** Calls back after each choice, in this tab or another. Returns what stops it. */
export function onAppearanceChange(listener: () => void): () => void {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributeFilter: [attribute] });
  return () => observer.disconnect();
}
