import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Progress } from "./index.tsx";

test("progress with a known total says how far it has got, out of 100", () => {
  const html = renderToStaticMarkup(<Progress label="Importing contacts" value={40} />);
  expect(html).toContain('role="progressbar"');
  expect(html).toContain('aria-valuenow="40"');
  expect(html).toContain('aria-valuemax="100"');
  expect(html).toContain("--ink-progress-value:40%");
  expect(html).toContain(">40%<");
});

test("progress without a known total says only that it is going on", () => {
  const html = renderToStaticMarkup(<Progress label="Preparing the export" />);
  expect(html).toContain('role="progressbar"');
  expect(html).not.toContain("aria-valuenow");
  expect(html).not.toContain("%");
});

test("a value is kept between nothing done and all of it", () => {
  expect(renderToStaticMarkup(<Progress label="x" value={140} />)).toContain('aria-valuenow="100"');
});
