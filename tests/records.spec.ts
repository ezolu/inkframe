// Every component that has a record, through every check. Nothing here names one.
import { checks, checksOfBoth, closeUp } from "./checks/index.ts";
import { test, versions } from "./support/example.ts";
import { records } from "./support/records.ts";

for (const record of records) {
  test.describe(record.name, () => {
    for (const [kind, check] of Object.entries(checks)) {
      test.describe(() => {
        test.use({ deviceScaleFactor: closeUp[kind] ?? 1 });
        for (const version of versions) {
          test(`${version} ${kind}`, ({ page }) => check(page, record, version));
        }
      });
    }
    for (const [kind, check] of Object.entries(checksOfBoth)) {
      test(kind, ({ page }) => check(page, record));
    }
  });
}
