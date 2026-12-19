import { expect, test } from "vite-plus/test";
import { catalogueTitle } from "./publication.ts";

test("only the public catalogue drops the preview label", () => {
  expect(catalogueTitle("https://inkframe.ezolu.com")).toBe("InkFrame catalogue");
  for (const origin of [
    "http://localhost:4174",
    "https://preview.example.org",
    "https://inkframe.ezolu.com.example.org",
  ])
    expect(catalogueTitle(origin)).toBe("InkFrame catalogue (private preview)");
});
