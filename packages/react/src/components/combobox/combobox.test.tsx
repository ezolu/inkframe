import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Combobox } from "./index.tsx";

test("before its script it is an input with the options as its suggestions, which a form sends", () => {
  const html = renderToStaticMarkup(
    <Combobox
      name="plant"
      defaultValue="Basil"
      options={["Basil", "Mint"]}
      noResultsLabel="None"
    />,
  );
  const listId = /<datalist id="([^"]+)"/.exec(html)![1];
  expect(html).toContain('data-no-results="None"');
  const input = /<input[^>]*>/.exec(html)![0];
  expect(input).toContain('name="plant"');
  expect(input).toContain(`list="${listId}"`);
  expect(input).toContain('value="Basil"');
  expect(html).toContain('<option value="Basil"></option><option value="Mint"></option>');
});

test("loading and an error are states of its own, with their words, as HTML writes them", () => {
  const loading = renderToStaticMarkup(<Combobox options={[]} loading loadingLabel="Wait" />);
  expect(loading).toContain('data-state="loading"');
  expect(loading).toContain('data-loading="Wait"');
  const error = renderToStaticMarkup(<Combobox options={[]} error="Offline" />);
  expect(error).toContain('data-state="error"');
  expect(error).toContain('data-error="Offline"');
});
