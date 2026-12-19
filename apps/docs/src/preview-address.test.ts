import { expect, test } from "vite-plus/test";
import {
  conditionsOf,
  editedKey,
  previewAddress,
  shownBy,
  withConditions,
} from "./preview-address.ts";

test("a page without settings shows previews as a new visitor has them", () => {
  expect(conditionsOf("?component=button")).toEqual({
    language: "en",
    long: false,
    version: "html",
  });
});

test("the page's address holds every setting of its previews", () => {
  expect(
    conditionsOf(
      "?component=tabs&width=390&language=ar&dir=ltr&appearance=dark&long&version=react",
    ),
  ).toEqual({
    width: 390,
    language: "ar",
    dir: "ltr",
    appearance: "dark",
    long: true,
    version: "react",
  });
});

test("a setting the catalogue does not offer is left at its start", () => {
  expect(conditionsOf("?width=5&language=fr&dir=up&appearance=pink&version=vue")).toEqual({
    language: "en",
    long: false,
    version: "html",
  });
});

test("settings go into the page's address beside what it already holds", () => {
  const search = withConditions("?component=tabs&release=0.3.0", {
    width: 320,
    language: "ur",
    appearance: "light",
    long: true,
    version: "react",
  });
  expect(search).toBe(
    "?component=tabs&release=0.3.0&width=320&language=ur&appearance=light&long=&version=react",
  );
  expect(conditionsOf(search)).toEqual({
    width: 320,
    language: "ur",
    appearance: "light",
    long: true,
    version: "react",
  });
});

test("settings at their start leave the address as short as it was", () => {
  expect(
    withConditions("?component=tabs&language=ar&long=", {
      language: "en",
      long: false,
      version: "html",
    }),
  ).toBe("?component=tabs");
});

test("a preview's frame is told what to show, in which state and under which conditions", () => {
  const shown = {
    name: "button",
    example: "variants",
    version: "react",
    state: "quiet-hover",
    language: "ar",
    dir: "ltr",
    appearance: "dark",
    long: true,
  } as const;
  const address = previewAddress(shown);
  expect(address).toBe(
    "preview.html?name=button&example=variants&version=react&state=quiet-hover&language=ar&dir=ltr&appearance=dark&long=",
  );
  expect(shownBy(address.slice(address.indexOf("?")))).toEqual(shown);
});

test("a frame told nothing more shows the example as it is", () => {
  const address = previewAddress({
    name: "button",
    example: "example",
    version: "html",
    language: "en",
    long: false,
  });
  expect(address).toBe("preview.html?name=button&example=example&version=html");
  expect(shownBy(address.slice(address.indexOf("?")))).toEqual({
    name: "button",
    example: "example",
    version: "html",
    language: "en",
    long: false,
  });
});

test("an example edited in one release waits for that release's frames alone", () => {
  const shown = { name: "button", example: "example", version: "html" } as const;
  expect(editedKey(shown, "1.0.0")).not.toBe(editedKey(shown, "1.1.0"));
  expect(editedKey(shown, "1.0.0")).toBe(editedKey({ ...shown }, "1.0.0"));
});
