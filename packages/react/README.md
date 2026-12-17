# @ezolu/inkframe-react

InkFrame for React: typed components over the styles of `@ezolu/inkframe`. It holds the icons, buttons, form fields, an app's name and the appearance switch so far. Install both packages, at the same version.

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

## An app's theme

The app's name, logo, accent and fonts are in one JSON file, the same one that an HTML app has: `packages/core/README.md` in InkFrame's repo gives its format. `inkframe-theme theme/theme.json` makes `theme/theme.css` from it, and fails on colours without enough contrast. Run it before the app's build:

```json
"build": "inkframe-theme theme/theme.json && vite build"
```

```tsx
import { AppName } from "@ezolu/inkframe-react";
import theme from "./theme/theme.json";
import "./theme/theme.css";

<AppName href="/">{theme.name}</AppName>;
```

## Icons

Every icon of [Lucide](https://lucide.dev/icons) is a component: `arrow-right` is `ArrowRightIcon`. Your build keeps only the ones you import.

```tsx
import { ArrowRightIcon, CircleCheckIcon } from "@ezolu/inkframe-react/icons";

<Button>
  Next step <ArrowRightIcon />
</Button>;
<CircleCheckIcon aria-label="Arrived" />;
```

An icon has the colour of the text around it and is 16px, or 14px and 20px with `size="compact"` and `size="comfortable"`. A screen reader passes it by unless it has an `aria-label`, which it needs when it says something that no text does. Arrows, and the other icons with a direction, are turned round where the nearest `dir` is `rtl`.

## Buttons

`variant` is `primary`, `quiet` or `destructive`, and `size` is `compact`, `default` or `comfortable`: 32px, 36px or 44px.

```tsx
import { Button, ButtonGroup, IconButton } from "@ezolu/inkframe-react";
import { PrinterIcon } from "@ezolu/inkframe-react/icons";

<Button type="submit" loading={saving} loadingLabel="Saving">
  Save changes
</Button>;

<ButtonGroup aria-label="Page">
  <Button variant="quiet">Copy</Button>
  <IconButton aria-label="Print">
    <PrinterIcon />
  </IconButton>
</ButtonGroup>;
```

- A button that is `loading` shows it, has a screen reader say its `loadingLabel`, and does nothing when it is pressed. It keeps the focus, which a `disabled` one loses.
- An `IconButton` is quiet unless it has another `variant`. It does not compile without an `aria-label` or an `aria-labelledby`, and neither does a `ButtonGroup`.

## Fields

`<Field>` gives an `<Input>`, a `<Textarea>` or a `<Select>` its label, its help and its error. Inside `<Form>`, an error appears when the form is sent too early, or when a person leaves a field they have changed, and goes when they correct the value.

```tsx
import { Button, Field, Form, Input } from "@ezolu/inkframe-react";

<Form errors={fromServer} onFormSubmit={({ email }) => signUp(email)}>
  <Field label="Email address" messages={{ valueMissing: "Enter your email address" }}>
    <Input name="email" type="email" required size="comfortable" />
  </Field>
  <Button type="submit">Continue</Button>
</Form>;
```

- `messages` has the words for each reason that `ValidityState` names. The browser's own are used where there are none.
- `errors` of `Form` is what a server found wrong, by the name of each control. Give it a new object after each answer. An error in it goes when the value changes.
- `error` of `Field` is for an app that checks its own values, as form libraries do. It stays, and stops the form, until the app takes it away.

## Light, Dark and System

`<AppearanceSwitch />` lets a person choose, and `useAppearance()` gives the choice and what changes it to a control of your own. Its `labels` and `aria-label` take the page's language.

So that a saved choice is there before the first paint, the `<head>` of the page also needs `appearance-head.js` from `@ezolu/inkframe`, as a plain script: served as a file, or put in the page by the build, as `examples/vite.config.ts` in InkFrame's repo does. `@ezolu/inkframe/base.css` gives the page itself InkFrame's background, text and `color-scheme`, and is optional.
