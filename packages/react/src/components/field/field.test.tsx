import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Checkbox } from "../checkbox/index.tsx";
import { Input } from "../input/index.tsx";
import { Select } from "../select/index.tsx";
import { Switch } from "../switch/index.tsx";
import { Textarea } from "../textarea/index.tsx";
import { Field } from "./index.tsx";

test.each([
  ["input", <Input key="it" name="city" />],
  ["textarea", <Textarea key="it" name="city" />],
  ["select", <Select key="it" name="city" />],
  ["input", <Checkbox key="it" name="city" />],
  ["input", <Switch key="it" name="city" />],
])("a label names its %s in a page rendered on a server", (element, control) => {
  const html = renderToStaticMarkup(<Field label="City">{control}</Field>);

  const [, target] = /<label[^>]* for="([^"]+)"[^>]*>City</.exec(html)!;
  expect(html).toMatch(new RegExp(`<${element}[^>]* id="${target}"`));
});

test("help and an error are there only when they have something to say", () => {
  const plain = renderToStaticMarkup(
    <Field label="City" help="" error="">
      <Input />
    </Field>,
  );
  expect(plain).not.toContain("<p");
  expect(plain).not.toContain("aria-invalid");

  const wrong = renderToStaticMarkup(
    <Field label="City" help="Where you live" error="Enter a city">
      <Input />
    </Field>,
  );
  expect(wrong).toMatch(/<p[^>]*>Where you live<\/p><p[^>]* role="alert"[^>]*>Enter a city<\/p>/);
  expect(wrong).toContain('aria-invalid="true"');
});
