# @ezolu/inkframe-react

InkFrame for React: typed components over the styles of `@ezolu/inkframe`. It holds a button, form fields and the appearance switch so far. Install both packages, at the same version.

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
