import { expect, test } from "vite-plus/test";
import { roleOf, urgencyOf } from "./status.ts";

test("what goes wrong breaks in; good news waits until the screen reader is done", () => {
  expect(urgencyOf("warning")).toBe("assertive");
  expect(urgencyOf("error")).toBe("assertive");
  expect(urgencyOf("success")).toBe("polite");
  expect(urgencyOf("information")).toBe("polite");
  expect(urgencyOf(undefined)).toBe("polite");
});

test("a message on the page has the role that says it as urgently", () => {
  expect(roleOf("error")).toBe("alert");
  expect(roleOf("warning")).toBe("alert");
  expect(roleOf("success")).toBe("status");
  expect(roleOf("information")).toBe("status");
});
