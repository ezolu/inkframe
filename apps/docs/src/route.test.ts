import { expect, test } from "vite-plus/test";
import { addressOf, routeOf } from "./route.ts";

test("the address names the page", () => {
  expect(routeOf("")).toEqual({ page: "home" });
  expect(routeOf("?component=icon-button")).toEqual({ page: "component", name: "icon-button" });
  expect(routeOf("?tokens=color")).toEqual({ page: "tokens", group: "color" });
});

test("each page has an address that leads back to it", () => {
  expect(addressOf({ page: "home" })).toBe("./");
  expect(addressOf({ page: "component", name: "icon-button" })).toBe("?component=icon-button");
  expect(addressOf({ page: "tokens", group: "color" })).toBe("?tokens=color");
});

test("what else the address holds is left for the page", () => {
  expect(routeOf("?component=button&language=ar")).toEqual({ page: "component", name: "button" });
});

test("the theme builder has a page of its own", () => {
  expect(routeOf("?theme")).toEqual({ page: "theme" });
  expect(addressOf({ page: "theme" })).toBe("?theme");
});
