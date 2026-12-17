// The checks, checked: the button's HTML example is broken on purpose, in one way
// for each kind, and that kind must notice. The record is the button's real one.
import { stripVTControlCharacters } from "node:util";
import type { Page } from "@playwright/test";
import { checks, checksOfBoth, closeUp } from "./checks/index.ts";
import { expect, exampleUrl, test } from "./support/example.ts";
import { recordOf } from "./support/records.ts";

type Kind = keyof typeof checks | keyof typeof checksOfBoth;
interface Broken {
  how: string;
  html: string;
  says: RegExp;
}

const button = '<button type="button" class="ink-button">Save changes</button>';
const styled = (css: string) => `<style>${css}</style>${button}`;

const broken: Record<Kind, Broken[]> = {
  "says the same to a screen reader": [
    {
      how: "another name",
      html: button.replace(">Save", ' aria-label="Send">Save'),
      says: /button "Send"/,
    },
  ],
  "answers the keyboard and the pointer": [
    {
      how: "a button that only the pointer can press",
      html: '<div role="button" tabindex="0" class="ink-button">Save changes</div>',
      says: /Enter: Presses it/,
    },
    {
      how: "a button that Tab passes by",
      html: button.replace("<button", '<button tabindex="-1"'),
      says: /Tab: Moves to the button/,
    },
    {
      how: "a button that only the keyboard can press",
      html: `${button}<script>
        addEventListener("click", (event) => event.detail && event.stopPropagation(), true);
      </script>`,
      says: /A click on Save changes: Presses it/,
    },
  ],
  "meets WCAG 2.2 AA": [
    {
      how: "a picture without a text",
      html: `${button}<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />`,
      says: /image-alt/,
    },
  ],
  "is clear in every state": [
    {
      how: "a label that fades on hover",
      html: styled(".ink-button:hover { background: #ca5342 }"),
      says: /hover, light: Save changes has 4\.3\d:1, not 4\.5:1/,
    },
    {
      how: "a label that fades under the finger",
      html: styled(".ink-button:active { color: #888 }"),
      says: /active, dark: Save changes has/,
    },
    {
      how: "a field with a faint outline",
      html: `${button}<input aria-label="Name" style="border: 1px solid #d3c9bd; background: #fff" />`,
      says: /example, light: <input .* has 1\.\d+:1, not 3:1/,
    },
    {
      how: "a faint icon",
      html: `${button}<svg width="20" height="20"><path fill="#ddd" d="M0 0h20v20z" /></svg>`,
      says: /example, light: <svg .* not 3:1/,
    },
  ],
  "keeps a saved Light or Dark": [
    {
      how: "a colour that only the system's setting changes",
      html: styled("@media (prefers-color-scheme: dark) { .ink-button { background: #333 } }"),
      says: /example, light chosen: \d+ pixels follow the system/,
    },
  ],
  "shows where the focus is": [
    {
      how: "no outline",
      html: styled(".ink-button:focus-visible { outline: none }"),
      says: /button "Save changes".* changes 0 of/,
    },
    {
      how: "an outline nobody can see",
      html: styled(".ink-button:focus-visible { outline-color: #eee }"),
      says: /example, light: - button "Save changes".* changes 0 of/,
    },
  ],
  "keeps its states in forced colours": [
    {
      how: "a current link that only a fill shows",
      html: `${button}<style>a[aria-current] { background: #ffd9d2; color: #8a2a1c }</style>
        <a href="#beds">Beds</a> <a href="#seeds" aria-current="page">Seeds</a>`,
      says: /example: <a href="#seeds" aria-current="page"> is current, which changes 0 pixels/,
    },
    {
      how: "an invalid field that only a shadow shows",
      html: `${button}<style>[aria-invalid] { box-shadow: inset 0 0 0 2px #a8203f }</style>
        <input aria-label="Name" aria-invalid="true" />`,
      says: /<input aria-label="Name" aria-invalid="true".*> is invalid, which changes 0 pixels/,
    },
    {
      how: "focus that only a shadow shows",
      html: styled(".ink-button:focus-visible { outline: none; box-shadow: 0 0 0 4px #c4402f }"),
      says: /focus that they take away[^]*button "Save changes".* changes 0 of/,
    },
  ],
  "is hit within 44px": [
    {
      how: "nothing around it to hit",
      html: styled(".ink-button::before { display: none }"),
      says: /is hit within [\d.]+ by 36/,
    },
    {
      how: "a small control that only its label shows",
      html: `${button}<label><input type="checkbox" style="opacity: 0" />Tell me</label>`,
      says: /<input .* is hit within/,
    },
  ],
  "fits a narrow screen in every language": [
    {
      how: "a label that stays on one line",
      html: styled(".ink-button { white-space: nowrap }"),
      says: /example, en, long: it is \d+px wide on a 320px screen/,
    },
    {
      how: "a label that leaves its button",
      html: styled(".ink-button { white-space: nowrap; width: 100px; overflow: visible }"),
      says: /leaves its control/,
    },
    {
      how: "a text with no translation",
      html: `${button}<p>Saved today</p>`,
      says: /"Saved today" is not in the record's text/,
    },
  ],
  "looks the same in HTML and React": [
    {
      how: "corners of its own",
      html: styled(".ink-button { border-radius: 4px }"),
      says: /example, light: \d+ pixels differ/,
    },
  ],
};

const record = recordOf("button");
const run = (page: Page, kind: Kind) =>
  kind in checks
    ? checks[kind as keyof typeof checks](page, record, "html")
    : checksOfBoth[kind as keyof typeof checksOfBoth](page, record);

for (const [kind, examples] of Object.entries(broken) as [Kind, Broken[]][]) {
  test.describe(kind, () => {
    test.use({ deviceScaleFactor: closeUp[kind] ?? 1 });

    for (const { how, html, says } of examples) {
      test(`fails for ${how}`, async ({ page }) => {
        const whole = await (await page.request.get(exampleUrl("button", "html"))).text();
        expect(whole).toContain(button);
        await page.route(`**${exampleUrl("button", "html")}*`, (route) =>
          route.fulfill({ contentType: "text/html", body: whole.replace(button, () => html) }),
        );

        const error = await run(page, kind).then(
          () => undefined,
          (thrown: Error) => {
            // The check is not for this browser.
            if (test.info().expectedStatus === "skipped") throw thrown;
            // Without the colours, and the marks that a printed list puts around each text.
            return stripVTControlCharacters(thrown.message).replaceAll("\\", "");
          },
        );

        expect(error, "what the check said").toMatch(says);
      });
    }
  });
}
