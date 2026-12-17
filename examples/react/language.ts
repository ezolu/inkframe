// The language that the person picked, kept for every page of the app.
import { useEffect, useSyncExternalStore } from "react";
import words from "../app/words.json" with { type: "json" };

const languages = ["en", "ar", "ur"] as const;
export type Language = (typeof languages)[number];
export type Words = keyof typeof words;

const place = "tansy-lane-language";
const listeners = new Set<() => void>();

function picked(): Language {
  const kept = localStorage.getItem(place);
  return languages.find((language) => language === kept) ?? "en";
}

/** Before React draws anything, so that the page never turns round. */
function turnPage(): void {
  document.documentElement.lang = picked();
  document.documentElement.dir = picked() === "en" ? "ltr" : "rtl";
}
turnPage();

export function pick(language: Language): void {
  localStorage.setItem(place, language);
  turnPage();
  for (const tell of listeners) tell();
}

function listen(tell: () => void): () => void {
  listeners.add(tell);
  return () => listeners.delete(tell);
}

export function useLanguage(): Language {
  return useSyncExternalStore(listen, picked);
}

/** Gives a text in the person's language. */
export function useWords(): (text: Words) => string {
  const language = useLanguage();
  return (text) => (language === "en" ? text : words[text][language]);
}

/** The name of the page, which is that of the step it shows. */
export function useTitle(text: Words): void {
  const title = useWords()(text);
  useEffect(() => {
    document.title = title;
  }, [title]);
}
