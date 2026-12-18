import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Banner } from "./index.tsx";

test("a banner says what happened across the page, with what to do next", () => {
  const html = renderToStaticMarkup(
    <Banner
      status="warning"
      title="Your trial ends in 3 days"
      action={<a href="#plan">Choose a plan</a>}
    />,
  );
  expect(html).toContain('class="ink-banner"');
  expect(html).toContain('role="alert"');
  expect(html).toContain('data-status="warning"');
  expect(html).toContain('<p class="ink-banner-title">Your trial ends in 3 days</p>');
  expect(html).toContain('<div class="ink-banner-action"><a href="#plan">Choose a plan</a></div>');
});

test("good news waits its turn", () => {
  expect(renderToStaticMarkup(<Banner status="information" title="New" />)).toContain(
    'role="status"',
  );
});
