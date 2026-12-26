import { approvalProblems, awaiting, unrecorded } from "./approvals.ts";
import { allRecords } from "./support/records.ts";
import { screenshotsOf } from "./support/screenshots.ts";

const problems = unrecorded(allRecords.map(({ name }) => name));
for (const record of allRecords) {
  const files = screenshotsOf(record).map(({ file }) => file);
  problems.push(...approvalProblems(record.name, files));
  for (const file of awaiting(record.name))
    problems.push(record.name + "/" + file + " awaits design approval");
}
if (problems.length) throw new Error(problems.join("\n"));
