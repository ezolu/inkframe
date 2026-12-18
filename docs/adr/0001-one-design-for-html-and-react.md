# One design for HTML and React

Some apps render HTML on a server in any language. Others are React apps. InkFrame serves both with one design, so that a fix to a colour or a focus ring is made once.

- **Design tokens are the one source.** A machine-readable set of tokens generates the CSS custom properties, the Tailwind theme and the TypeScript definitions.
- **HTML apps need no Node.js.** They get prebuilt CSS and documented markup. Native HTML behaviour comes first, and a small optional script is added only where a control needs one.
- **React apps get typed components**, which take their behaviour from Base UI and wear the same stylesheet as the HTML (ADR 0005). The Tailwind theme is for the app's own styles.
- **The same checks run on both.** A component is done when its HTML and its React example look the same and behave the same.
- **An app serves everything itself**: styles, fonts, icons and scripts. Nothing is fetched from a third party.

## Considered options

- **React only**: an app that renders its HTML on a server would need a second way to render and a Node.js build.
- **A stylesheet for each**: every change to the design would be made twice, and the two would drift apart.
