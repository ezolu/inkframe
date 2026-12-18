import { expect, test } from "vite-plus/test";
import { allowed } from "./file-check.ts";

const file = (name: string, type: string, size = 10) => ({ name, type, size });

test("anything is allowed when the field says nothing", () => {
  expect(allowed(file("notes.txt", "text/plain"), {})).toBe(true);
});

test("accept names extensions and types, with a wildcard, as the browser's chooser does", () => {
  const accept = ".pdf, image/*";
  expect(allowed(file("Receipt.PDF", "application/pdf"), { accept })).toBe(true);
  expect(allowed(file("shop.png", "image/png"), { accept })).toBe(true);
  expect(allowed(file("notes.txt", "text/plain"), { accept })).toBe(false);
  expect(allowed(file("data.csv", "text/csv"), { accept: "text/csv" })).toBe(true);
});

test("a file larger than the largest allowed is not", () => {
  expect(allowed(file("a.pdf", "application/pdf", 2_000_000), { maxSize: 2_000_000 })).toBe(true);
  expect(allowed(file("a.pdf", "application/pdf", 2_000_001), { maxSize: 2_000_000 })).toBe(false);
});
