import { expect, test } from "vite-plus/test";
import { latestStable, stableReleases } from "./catalogue-releases.ts";

test("the stable releases, newest first, leave out what is not stable yet", () => {
  expect(stableReleases(["0.9.0", "0.10.0", "1.0.0-rc.1", "0.10.1", "0.2.0"])).toEqual([
    "0.10.1",
    "0.10.0",
    "0.9.0",
    "0.2.0",
  ]);
});

test("the latest stable release is the one that opens", () => {
  expect(latestStable(["1.0.0-rc.1", "0.10.0", "0.9.0"])).toBe("0.10.0");
  expect(latestStable(["1.0.0-rc.1"])).toBeUndefined();
});
