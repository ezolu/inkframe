import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Dialog } from "./index.tsx";

const draw = (props: Partial<Parameters<typeof Dialog>[0]> = {}) =>
  renderToStaticMarkup(
    <Dialog open={false} onOpenChange={() => {}} title="Rename bed" {...props}>
      Words
    </Dialog>,
  );

test("a server draws it closed, named by its heading, with a form that closes it", () => {
  const html = draw({ closeLabel: "Close", actions: <button value="save">Save</button> });

  expect(html).toMatch(/^<dialog aria-labelledby="([^"]+)" class="ink-dialog">/);
  expect(html).not.toMatch(/<dialog[^>]* open/);
  const id = /aria-labelledby="([^"]+)"/.exec(html)![1];
  expect(html).toContain(`id="${id}"`);
  expect(html).toMatch(/<h2[^>]*>Rename bed<\/h2>/);
  expect(html).toMatch(/<form (?=[^>]*method="dialog")[^>]*class="ink-dialog-form"/);
  expect(html).toMatch(/<button[^>]*type="submit"[^>]*aria-label="Close"/);
  expect(html).toContain('<div class="ink-dialog-body">Words</div>');
  expect(html).toContain('<div class="ink-dialog-footer"><button value="save">Save</button>');
});

test("a drawer or a bottom sheet says where it is, and the middle is the usual place", () => {
  expect(draw({ placement: "end" })).toContain('data-placement="end"');
  expect(draw({ placement: "bottom" })).toContain('data-placement="bottom"');
  expect(draw({ placement: "center" })).not.toContain("data-placement");
});

test("without a close label there is no close button, as when a choice is required", () => {
  expect(draw({ requireChoice: true })).not.toContain("<button");
});
