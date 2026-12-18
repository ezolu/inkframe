import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { FileUpload } from "./index.tsx";

test("it is a file input that controls the list of its files", () => {
  const html = renderToStaticMarkup(<FileUpload name="receipts" accept=".pdf" maxSize={2000} />);
  const input = /<input[^>]*>/.exec(html)![0];
  expect(input).toContain('type="file"');
  expect(input).toContain('name="receipts"');
  expect(input).toContain('accept=".pdf"');
  const listId = /aria-controls="([^"]+)"/.exec(input)![1];
  expect(html).toMatch(new RegExp(`<ul[^>]* id="${listId}"[^>]*></ul>`));
});

test("each file listed says its state, and its buttons are named after it", () => {
  const html = renderToStaticMarkup(
    <FileUpload
      defaultFiles={[
        { name: "lease.pdf", state: "complete" },
        { name: "plan.png", state: "uploading", progress: 40 },
        { name: "taxi.pdf", state: "failed", message: "The connection was lost" },
        { name: "film.mov", state: "rejected" },
      ]}
      labels={{ complete: "Done" }}
    />,
  );
  const rows = html.match(/<li[^]*?<\/li>/g)!;
  expect(rows).toHaveLength(4);
  const text = (row: string) =>
    row
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  expect(text(rows[0]!)).toBe("lease.pdf Done Remove");
  expect(text(rows[2]!)).toBe("taxi.pdf The connection was lost Retry Remove");
  expect(text(rows[3]!)).toBe("film.mov This file is not allowed Remove");

  expect(rows[1]).toMatch(/role="progressbar"[^>]*aria-valuenow="40"/);
  const nameId = /<span[^>]* id="([^"]+)"[^>]*>taxi\.pdf</.exec(rows[2]!)![1];
  for (const action of ["Retry", "Remove"]) {
    const button = new RegExp(`<button[^>]*>${action}</button>`).exec(rows[2]!)![0];
    const [self, file] = /aria-labelledby="([^"]+)"/.exec(button)![1]!.split(" ");
    expect(button).toContain(`id="${self}"`);
    expect(file).toBe(nameId);
  }
});
