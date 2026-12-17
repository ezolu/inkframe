import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { AppFrame } from "./index.tsx";

test("what a person reaches first is first, and the link past the navigation leads to the content", () => {
  const html = renderToStaticMarkup(
    <AppFrame skipLabel="Skip to content" dock="[dock]" sidebar="[sidebar]" topBar="[top bar]">
      [content]
    </AppFrame>,
  );

  expect(html.replace(/<[^>]+>/g, "")).toBe("Skip to content[sidebar][top bar][content][dock]");
  expect(html).toContain('href="#content"');
  expect(html).toMatch(/<main [^>]*id="content"/);
});

test("the content can have an id of the app's own", () => {
  const html = renderToStaticMarkup(<AppFrame skipLabel="Skip to content" contentId="beds" />);

  expect(html).toContain('href="#beds"');
  expect(html).toContain('id="beds"');
});
