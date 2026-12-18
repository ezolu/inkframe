import { expect, test } from "vite-plus/test";
import { placeBeside } from "./anchor.ts";

const viewport = { width: 400, height: 600 };
const trigger = { top: 100, bottom: 140, left: 50, right: 150 };
const overlay = { width: 200, height: 120 };

test("a menu opens under its trigger, lined up with its start", () => {
  expect(placeBeside(trigger, overlay, viewport, { side: "below" })).toEqual({ x: 50, y: 144 });
});

test("in a right-to-left page its start is the trigger's right", () => {
  expect(placeBeside(trigger, overlay, viewport, { side: "below", rtl: true })).toEqual({
    x: 8,
    y: 144,
  });
});

test("near the bottom it opens above, and near the side it stays in the page", () => {
  const low = { top: 520, bottom: 560, left: 300, right: 390 };
  expect(placeBeside(low, overlay, viewport, { side: "below" })).toEqual({ x: 192, y: 396 });
});

test("a tooltip sits above, at the middle, and goes under when there is no room", () => {
  expect(placeBeside(trigger, overlay, viewport, { side: "above", align: "center" })).toEqual({
    x: 8,
    y: 144,
  });
  const lower = { ...trigger, top: 300, bottom: 340 };
  expect(placeBeside(lower, overlay, viewport, { side: "above", align: "center" })).toEqual({
    x: 8,
    y: 176,
  });
});

test("an overlay taller than either side keeps inside the page", () => {
  const tall = { width: 100, height: 580 };
  expect(placeBeside(trigger, tall, viewport, { side: "below" }).y).toBe(12);
});
