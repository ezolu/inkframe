import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Button } from "./index.tsx";

test("a button does not submit a form unless it is asked to", () => {
  expect(renderToStaticMarkup(<Button>Save</Button>)).toContain('type="button"');
  expect(renderToStaticMarkup(<Button type="submit">Save</Button>)).toContain('type="submit"');
});

test("an app's own class and attributes are added to the button's", () => {
  const html = renderToStaticMarkup(
    <Button className="mt-4" aria-describedby="note">
      Save
    </Button>,
  );

  expect(html).toContain('class="ink-button mt-4"');
  expect(html).toContain('aria-describedby="note"');
});
