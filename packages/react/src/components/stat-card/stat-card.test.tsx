import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { StatCard } from "./index.tsx";

test("a stat card says what its number is before the number", () => {
  expect(renderToStaticMarkup(<StatCard label="Members" value="128" />)).toBe(
    '<div class="ink-card ink-stat-card"><p class="ink-stat-card-label">Members</p><p class="ink-stat-card-value">128</p></div>',
  );
});
