import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Spinner } from "./index.tsx";

test("a spinner says what is loading, politely", () => {
  expect(renderToStaticMarkup(<Spinner label="Loading members" />)).toBe(
    '<span role="status" class="ink-spinner"><span class="ink-spinner-label">Loading members</span></span>',
  );
});
