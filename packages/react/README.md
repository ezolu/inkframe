# @ezolu/inkframe-react

InkFrame for React: typed components over the styles of `@ezolu/inkframe`. It holds a button and the appearance switch so far. Install both packages, at the same version.

```css
@import "tailwindcss";
@import "@ezolu/inkframe/inkframe.css";
@import "@ezolu/inkframe/tailwind.css";
```

```tsx
import { Button } from "@ezolu/inkframe-react";

<Button onClick={save}>Save changes</Button>;
```

An app without Tailwind CSS leaves out the first and the last import.

## Light, Dark and System

`<AppearanceSwitch />` lets a person choose, and `useAppearance()` gives the choice and what changes it to a control of your own. Its `labels` and `aria-label` take the page's language.

So that a saved choice is there before the first paint, the `<head>` of the page also needs `appearance-head.js` from `@ezolu/inkframe`, as a plain script: served as a file, or put in the page by the build, as `examples/vite.config.ts` in InkFrame's repo does. `@ezolu/inkframe/base.css` gives the page itself InkFrame's background, text and `color-scheme`, and is optional.
