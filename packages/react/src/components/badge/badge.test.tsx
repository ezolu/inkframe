import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Badge } from "./index.tsx";

test("a badge says its words, with a status as the HTML version writes it", () => {
  const paid = renderToStaticMarkup(<Badge status="success">Paid</Badge>);
  expect(paid).toContain(">Paid<");
  expect(paid).toContain('data-status="success"');
});

test("a neutral badge has no status of its own", () => {
  const draft = renderToStaticMarkup(<Badge>Draft</Badge>);
  expect(draft).toContain(">Draft<");
  expect(draft).not.toContain("data-status");
});
