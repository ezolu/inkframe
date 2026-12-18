import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Badge } from "./index.tsx";

test("a badge says its status with a shared meaning, and neutral says none", () => {
  expect(renderToStaticMarkup(<Badge status="success">Paid</Badge>)).toBe(
    '<span class="ink-badge" data-status="success">Paid</span>',
  );
  expect(renderToStaticMarkup(<Badge>Draft</Badge>)).toBe('<span class="ink-badge">Draft</span>');
});
