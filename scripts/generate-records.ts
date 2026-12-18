// Writes every component's record to one file, for the checks and the catalogue.
import { mkdirSync, writeFileSync } from "node:fs";
import { readRecords } from "./component-records.ts";

const repo = new URL("../", import.meta.url);
const out = new URL("examples/generated/", repo);
const records = await readRecords(repo);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("records.json", out), `${JSON.stringify(records, null, 2)}\n`);
