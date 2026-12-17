import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Text } from "./index.tsx";

test("it is a paragraph, or the element it is given, with an app's own class", () => {
  expect(renderToStaticMarkup(<Text>Sent today</Text>)).toBe('<p class="ink-text">Sent today</p>');

  const html = renderToStaticMarkup(
    <Text render={<figcaption />} size="small" tone="muted" className="mb-4">
      Sent today
    </Text>,
  );

  expect(html).toMatch(/^<figcaption [^>]*>Sent today<\/figcaption>$/);
  expect(html).toContain('class="ink-text mb-4"');
  expect(html).toContain('data-size="small"');
  expect(html).toContain('data-tone="muted"');
});
