import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Avatar, initials } from "./index.tsx";

test("an avatar is named after its person, and shows their initials under the picture", () => {
  const html = renderToStaticMarkup(<Avatar name="Amina Yusuf" src="amina.jpg" />);
  expect(html).toContain(
    '<span class="ink-avatar" role="img" aria-label="Amina Yusuf"><span aria-hidden="true">AY</span><img alt="" src="amina.jpg"/></span>',
  );
});

test("an avatar with no picture shows the initials alone", () => {
  expect(renderToStaticMarkup(<Avatar name="Amina Yusuf" />)).not.toContain("<img");
});

test("an avatar beside the person's name says nothing to a screen reader", () => {
  expect(renderToStaticMarkup(<Avatar name="Amina Yusuf" decorative />)).toBe(
    '<span class="ink-avatar" aria-hidden="true"><span>AY</span></span>',
  );
});

test("initials are the first letters of the first and last names, in any script", () => {
  expect(initials("Amina Yusuf")).toBe("AY");
  expect(initials("Tomás de la Cruz")).toBe("TC");
  expect(initials("  cher ")).toBe("C");
  expect(initials("أمينة يوسف")).toBe("أي");
});
