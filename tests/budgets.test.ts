import { expect, test } from "vite-plus/test";
import { budgets, overBudget, weigh } from "./budgets.ts";

const file = (url: string, text: string) => ({ url, body: Buffer.from(text) });

test("each file a page asks for is weighed as the server would send it, by its kind", () => {
  const weights = weigh([
    file("http://127.0.0.1/html/inkframe/inkframe.css", "a".repeat(1000)),
    file("http://127.0.0.1/html/language.js", "a".repeat(1000)),
    file("http://127.0.0.1/html/app/words.json", "a".repeat(1000)),
    file("http://127.0.0.1/html/inkframe/fonts/a.woff2", "b".repeat(1000)),
    file("http://127.0.0.1/html/sign-in.html", "c".repeat(1000)),
  ]);
  // 1000 of one letter is 11 bytes with Brotli: what a server that compresses sends.
  expect(weights).toEqual({ css: 11, js: 22, fonts: 11 });
});

test("an address's query does not change its kind", () => {
  expect(weigh([file("http://127.0.0.1/react/assets/app.css?v=2", "a")]).css).toBeGreaterThan(0);
});

test("what is over its budget is named, with both numbers", () => {
  expect(
    overBudget("react", { css: 10, js: 20, fonts: 30 }, { css: 10, js: 19, fonts: 31 }),
  ).toEqual(["react: js is 20 bytes with Brotli, over its budget of 19"]);
});

test("each version has a budget for each kind", () => {
  for (const version of ["html", "react"] as const) {
    expect(Object.keys(budgets[version]).sort()).toEqual(["css", "fonts", "js"]);
  }
});
