#!/usr/bin/env node
// Makes an app's styles from its theme: inkframe-theme theme.json [theme.css]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contrastProblems, type Theme, themeCss, themeProblems } from "./theme.ts";

const [from, to = from && join(dirname(from), "theme.css"), ...more] = process.argv.slice(2);

if (!from || !to || from.startsWith("-") || more.length > 0) {
  fail(["Name the theme, and the styles to write: inkframe-theme theme.json theme.css"]);
} else {
  try {
    const theme = read(from);
    const unclear = contrastProblems(theme);
    if (unclear.length > 0) {
      fail([
        `${from}: nothing is made, since these colours are too close to be told apart:`,
        ...unclear.map(
          ({ appearance, front, back, ratio, target }) =>
            // Cut off and not rounded, so that 4.497 does not read as 4.5.
            `  ${appearance}: ${front} on ${back} has ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1, needs ${target}:1`,
        ),
      ]);
    } else {
      writeFileSync(to, themeCss(theme));
      console.log(`${to}: the styles of ${theme.name}`);
    }
  } catch (error) {
    fail([error instanceof Error ? error.message : String(error)]);
  }
}

function read(file: string): Theme {
  const text = readFileSync(file, "utf8");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    throw new Error(`${file}: not JSON. ${(error as Error).message}`, { cause: error });
  }
  const problems = themeProblems(value);
  if (problems.length === 0) return value as Theme;
  throw new Error(
    problems.map(({ at, message }) => [file, at, message].filter(Boolean).join(": ")).join("\n"),
  );
}

function fail(lines: string[]): void {
  console.error(lines.join("\n"));
  process.exitCode = 1;
}
