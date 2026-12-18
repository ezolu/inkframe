import { expect, test } from "vite-plus/test";
import { kindOf, statesByKind } from "./state-kinds.ts";

test("a state named as a kind is of that kind", () => {
  for (const name of ["hover", "focus", "active", "disabled", "loading", "selected", "error"]) {
    expect(kindOf({ name, means: "" })).toBe(name);
  }
});

test("the records' own words for a kind are read as that kind", () => {
  expect(kindOf({ name: "rest", means: "" })).toBe("default");
  expect(kindOf({ name: "invalid", means: "" })).toBe("error");
  expect(kindOf({ name: "no-results", means: "" })).toBe("empty");
});

test("a state is of the kind its last word names", () => {
  expect(kindOf({ name: "quiet-hover", means: "" })).toBe("hover");
  expect(kindOf({ name: "invalid-focus", means: "" })).toBe("focus");
  expect(kindOf({ name: "partly-selected", means: "" })).toBe("selected");
});

test("a state whose name says no kind has none, unless its record gives one", () => {
  expect(kindOf({ name: "open", means: "" })).toBeUndefined();
  expect(kindOf({ name: "unselected", means: "" })).toBeUndefined();
  expect(kindOf({ name: "copied", means: "", kind: "success" })).toBe("success");
  expect(kindOf({ name: "focus-name", means: "", kind: "focus" })).toBe("focus");
});

test("states come in the order of the kinds, those of no kind last, and kinds without one are left out", () => {
  const states = [
    { name: "open", means: "" },
    { name: "disabled", means: "" },
    { name: "hover", means: "" },
    { name: "rest", means: "" },
    { name: "quiet-hover", means: "" },
  ];
  expect(
    statesByKind(states).map(({ kind, states }) => [kind, states.map(({ name }) => name)]),
  ).toEqual([
    ["default", ["rest"]],
    ["hover", ["hover", "quiet-hover"]],
    ["disabled", ["disabled"]],
    [undefined, ["open"]],
  ]);
});
