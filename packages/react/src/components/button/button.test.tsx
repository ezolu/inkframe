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

test("a button that is loading keeps its place for the keyboard, unless it is disabled too", () => {
  const loading = renderToStaticMarkup(
    <Button loading loadingLabel="Saving">
      Save
    </Button>,
  );
  expect(loading).toContain('aria-disabled="true"');
  expect(loading).toContain('aria-description="Saving"');
  expect(loading).not.toContain(" disabled=");

  expect(
    renderToStaticMarkup(
      <Button loading disabled>
        Save
      </Button>,
    ),
  ).toContain('disabled=""');
});
