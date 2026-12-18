import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Heading } from "./index.tsx";

test("the level is the element's, and the size only how it looks", () => {
  expect(renderToStaticMarkup(<Heading level={1}>Orders</Heading>)).toBe(
    '<h1 class="ink-heading">Orders</h1>',
  );
  expect(
    renderToStaticMarkup(
      <Heading level={2} size="part" className="mb-4">
        Orders
      </Heading>,
    ),
  ).toBe('<h2 data-size="part" class="ink-heading mb-4">Orders</h2>');
});
