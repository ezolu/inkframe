import { expect, openExample, test, versions } from "../support/example.ts";
import { distance, renderedColours } from "../support/pixels.ts";

// From the design, not from the tokens: a token changed by mistake fails here.
const colours = {
  light: {
    rest: { fill: "#c4402f", text: "#ffffff" },
    hover: { fill: "#a13424", text: "#ffffff" },
  },
  dark: {
    rest: { fill: "#ff7868", text: "#151513" },
    hover: { fill: "#ff9385", text: "#151513" },
  },
};

test.use({ deviceScaleFactor: 4 });

for (const version of versions) {
  for (const appearance of ["light", "dark"] as const) {
    test(`${version}, ${appearance}: has the design's colours at rest and on hover`, async ({
      page,
    }) => {
      await openExample(page, "button", version, { appearance });
      const button = page.getByRole("button");

      for (const state of ["rest", "hover"] as const) {
        if (state === "hover") await button.hover();
        const { fill, text } = await renderedColours(button);
        const expected = colours[appearance][state];
        expect(fill, state).toBe(expected.fill);
        expect(distance(text, expected.text), state).toBeLessThanOrEqual(2);
      }
    });
  }
}
