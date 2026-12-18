import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Skeleton } from "./index.tsx";

test("a skeleton is a shape that nothing reads out", () => {
  expect(renderToStaticMarkup(<Skeleton shape="circle" />)).toBe(
    '<span aria-hidden="true" class="ink-skeleton" data-shape="circle"></span>',
  );
});
