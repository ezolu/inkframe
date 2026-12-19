import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { compileExample } from "./compile.ts";
import metadata from "@ezolu/inkframe/catalogue.json";
import type { CatalogueMetadata } from "../../../scripts/catalogue-metadata.ts";

const { components: records } = metadata as unknown as CatalogueMetadata;

const tested = import.meta.glob<{ default: ComponentType }>("../../../examples/components/*/*.tsx");

test("an edited example renders what it now says", () => {
  const Edited = compileExample(`import { Button } from "@ezolu/inkframe-react";

export default function Example() {
  return <Button variant="quiet">Keep as draft</Button>;
}
`);
  const html = renderToStaticMarkup(<Edited />);
  expect(html).toContain('data-variant="quiet"');
  expect(html).toContain("Keep as draft");
});

test("every React example, compiled as a reader would edit it, renders as the tested example", async () => {
  for (const record of records) {
    for (const example of record.examples) {
      const { default: Tested } =
        await tested[`../../../examples/components/${record.name}/${example.id}.tsx`]!();
      const Compiled = compileExample(example.react);
      expect(renderToStaticMarkup(<Compiled />), `${record.name} ${example.id}`).toBe(
        renderToStaticMarkup(<Tested />),
      );
    }
  }
});

test("a mistake says what is wrong", () => {
  expect(() => compileExample("export default function Example() { return <Button> }")).toThrow(
    /Unexpected|Unterminated|Expected/,
  );
  expect(() =>
    compileExample('import pad from "left-pad";\nexport default () => pad("x");'),
  ).toThrow("left-pad");
  expect(() => compileExample("export const one = 1;")).toThrow("export default");
});
