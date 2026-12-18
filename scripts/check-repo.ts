// Runs the repo's own rules over every file git tracks or would track.
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { checkRepo } from "./repo-checks.ts";

const listed = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  {
    encoding: "utf8",
  },
);

const files = [...new Set(listed.split("\0"))]
  // A file deleted but not yet committed is still listed.
  .filter((path) => path !== "" && lstatSync(path, { throwIfNoEntry: false })?.isFile())
  .map((path) => ({ path, text: readFileSync(path, "utf8") }))
  .filter(({ text }) => !text.includes("\0"));

const problems = checkRepo(files);
for (const { path, line, message } of problems) console.error(`${path}:${line}: ${message}`);
if (problems.length > 0) process.exitCode = 1;
