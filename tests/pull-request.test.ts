import { expect, test } from "vite-plus/test";
import { selectors } from "./pull-request.ts";

const record = "examples/components/button/record.ts";
const before =
  'export default { use: "save", state: {category: "one"} } satisfies ComponentRecord;';
const after = before.replace("{ use", '{ category: "Actions", featured: 1, showcase: "Demo", use');
test("only literal top-level browsing fields skip component specs", () => {
  expect(
    selectors(
      [record],
      () => before,
      () => after,
    ),
  ).toEqual(["language", "catalogue"]);
  for (const change of [
    after.replace("save", "submit"),
    after.replace("one", "two"),
    after.replace("1", "choose()"),
  ]) {
    expect(
      selectors(
        [record],
        () => before,
        () => change,
      ),
    ).toContain("button");
  }
  expect(
    selectors(
      [record],
      () => undefined,
      () => after,
    ),
  ).toContain("button");
  expect(
    selectors(
      [record, "packages/core/src/components/button/style.css"],
      () => before,
      () => after,
    ),
  ).toContain("button");
  expect(selectors(["apps/docs/src/page.tsx"], () => undefined)).toEqual(["language", "catalogue"]);
});
