import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Avatar, initials } from "./index.tsx";

test("an avatar is named after its person, and shows their initials under the picture", () => {
  const html = renderToStaticMarkup(<Avatar name="Amina Yusuf" src="amina.jpg" />);
  expect(html).toMatch(/<span[^>]* role="img" aria-label="Amina Yusuf">/);
  // The initials are not read out as well as the name, nor the picture.
  expect(html).toContain('<span aria-hidden="true">AY</span>');
  expect(html).toContain('<img alt="" src="amina.jpg"/>');
});

test("an avatar with no picture shows the initials alone", () => {
  expect(renderToStaticMarkup(<Avatar name="Amina Yusuf" />)).not.toContain("<img");
});

test("an avatar beside the person's name says nothing to a screen reader", () => {
  const html = renderToStaticMarkup(<Avatar name="Amina Yusuf" decorative />);
  expect(html).toMatch(/^<span[^>]* aria-hidden="true">/);
  expect(html).not.toContain("role=");
  expect(html).not.toContain("aria-label");
  expect(html).toContain(">AY<");
});

test("an app's own class and attributes are added to the avatar's", () => {
  const html = renderToStaticMarkup(<Avatar name="Amina Yusuf" className="mt-4" title="Amina" />);
  expect(html).toMatch(/class="[^"]*\bmt-4\b/);
  expect(html).toContain('title="Amina"');
});

test("initials are the first letters of the first and last names, in any script", () => {
  expect(initials("Amina Yusuf")).toBe("AY");
  expect(initials("Tomás de la Cruz")).toBe("TC");
  expect(initials("  cher ")).toBe("C");
  expect(initials("أمينة يوسف")).toBe("أي");
});
