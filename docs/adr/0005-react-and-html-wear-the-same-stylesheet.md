# React and HTML wear the same stylesheet

Each component has one `style.css`, in `packages/core`, for a class of its own such as `.ink-button`. The HTML example writes the class, and the React component writes the same one. React components take their behaviour from Base UI and hold no styles and no Tailwind utilities of their own.

- **Styles sit in Tailwind's cascade layers**: tokens in `theme`, components in `components`. An app's Tailwind utility therefore wins over a component's style, and so does anything an app writes outside a layer. The same file loads in an app without Tailwind, where the layers are plain CSS.
- **A component sets everything that a browser or Tailwind's reset would set for it**, so that it looks the same with the reset and without.
- **The Tailwind theme uses shadcn/ui's names** where it has one (`background`, `primary`, `primary-foreground`, `ring`), so that a shadcn/ui component an app adds for itself takes InkFrame's colours.
- **`@ezolu/inkframe-react` has `@ezolu/inkframe` of the exact same version as a peer dependency.** An app lists both, loads the styles from the second, and is told when the versions differ.

## Considered options

- **Tailwind utilities in the React components, as shadcn/ui writes them**: familiar to people who use shadcn/ui, but every look would be written twice, once for each version, and each app's Tailwind would have to scan our package.
- **A React component's styles made from the CSS at build time**: one source, at the price of a tool of our own between a style and what a developer sees in the browser.

## Consequences

A reset that an app loads outside any layer, such as `button { background: none }`, also wins over our styles. Such an app puts its reset in a layer.
