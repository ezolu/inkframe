# @ezolu/inkframe-react

InkFrame for React: typed components over the styles of `@ezolu/inkframe`, for all 64 components, under the MIT licence. Install both packages, at the same exact version:

```bash
npm install --save-exact @ezolu/inkframe @ezolu/inkframe-react
```

The [catalogue](https://inkframe.ezolu.com) has every component of each stable version, with examples to try and to copy, its properties, its states, its keyboard and how to use it well. `catalogue.json` in this package holds the same for a tool or a coding agent, offline. This page covers the foundations and the first controls: the theme, the fonts, languages, the layouts and the appearance.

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

## Fonts, languages and reading direction

The fonts come with `inkframe.css`, and your build copies their files. A page asks for Noto Sans Arabic only when it shows Arabic script. `packages/core/README.md` in InkFrame's repo says more.

Set `lang` and `dir` on the `html` element, and change both when a person changes the language. One part of a page can have its own `dir`, such as `<Input type="email" dir="ltr" />`.

## Headings, text, links and code

```tsx
import { Code, Heading, Link, Text } from "@ezolu/inkframe-react";

<Heading level={1}>Orders</Heading>
<Text>
  A parcel can wait. <Link href="/waiting">How long we keep it</Link>
</Text>
<Text tone="muted">The key needs <Code>orders:read</Code></Text>
<Link standalone render={<RouterLink to="/recover" />}>Forgot your password?</Link>
```

`level` is the heading's place in the page's outline, and `size` changes how large it looks. `render` gives a `Link` or a `Text` another element, such as the link of your router.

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

`<Field>` gives an `<Input>`, a `<Textarea>`, a `<Select>`, a `<Checkbox>` or a `<Switch>` its label, its help and its error. Inside `<Form>`, an error appears when the form is sent too early, or when a person leaves a field they have changed, and goes when they correct the value.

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

## Choices

`<RadioGroup>` and `<CheckboxGroup>` give several choices one label, help and error, with the same `messages` and `error` as a `<Field>`. Each `<Choice>` has a label, and its own help if it needs any.

```tsx
import { Choice, Radio, RadioGroup } from "@ezolu/inkframe-react";

<RadioGroup
  label="How should we send it?"
  name="delivery"
  required
  messages={{ valueMissing: "Pick how we should send it" }}
>
  <Choice label="To your door" help="In two or three days">
    <Radio value="door" />
  </Choice>
  <Choice label="To a shop near you">
    <Radio value="shop" />
  </Choice>
</RadioGroup>;
```

- `name` goes on the group. `defaultValue`, `value` and `onValueChange` have one value for radios, and a list for checkboxes.
- `<Checkbox indeterminate>` is partly selected until the app says otherwise.

## Layout

`<Container>`, `<Stack>`, `<Grid>`, `<Card>`, `<Divider>` and `<SplitPanel>` arrange a page without spacing of your own. Each looks at the room it has and not at the screen, so the same part works across a page and in a narrow column.

```tsx
import { Card, Container, Grid, Stack } from "@ezolu/inkframe-react";

<Container size="wide" render={<main />}>
  <Stack gap={6}>
    <h1>Beds</h1>
    <Grid render={<ul role="list" />}>
      <Card render={<li />}>Tomatoes</Card>
      <Card render={<li />}>Beans</Card>
    </Grid>
  </Stack>
</Container>;
```

- `gap` is in steps of 4px, and 4 (16px) when it is left out. It is all the space between two parts: their own margins above and below are taken away.
- `render` makes a part another element than a `div`, such as a list, a form or the main part of a page.
- `<SplitPanel>` takes two panes, side by side from 640px, and `wider` makes one twice as wide as the other.

## The Ink Frame

`<AppFrame>` is a whole page. From 768px it shows its `sidebar` beside a rounded sheet, and below that its `topBar` and its `dock`. What is in it goes on the sheet, which is the page's `main`.

```tsx
import {
  AppFrame,
  AppName,
  Container,
  Dock,
  DockItem,
  Sidebar,
  SidebarItem,
  SidebarNav,
  TopBar,
} from "@ezolu/inkframe-react";
import { SproutIcon } from "@ezolu/inkframe-react/icons";

<AppFrame
  skipLabel="Skip to content"
  sidebar={
    <Sidebar>
      <AppName href="/">Tansy Lane</AppName>
      <SidebarNav aria-label="Main">
        <SidebarItem render={<RouterLink to="/beds" />} current>
          <SproutIcon />
          Beds
        </SidebarItem>
      </SidebarNav>
    </Sidebar>
  }
  topBar={
    <TopBar>
      <AppName href="/">Tansy Lane</AppName>
    </TopBar>
  }
  dock={
    <Dock aria-label="Main">
      <DockItem render={<RouterLink to="/beds" />} current>
        <SproutIcon />
        Beds
      </DockItem>
    </Dock>
  }
>
  <Container size="wide">...</Container>
</AppFrame>;
```

It knows nothing of your routes or of who may open them: give it the sections a person has, with `current` on the open one. `packages/core/README.md` in InkFrame's repo says what else a page needs.

## Simple layout

For an app with few sections: the navigation at the top, and the content under it.

```tsx
import { AppName, SimpleLayout, TopNavigation, TopNavigationLink } from "@ezolu/inkframe-react";

<SimpleLayout
  navigation={
    <TopNavigation aria-label="Main" name={<AppName href="/">{theme.name}</AppName>} end={account}>
      <TopNavigationLink href="/beds" current>
        Beds
      </TopNavigationLink>
      <TopNavigationLink render={<RouterLink to="/seeds" />}>Seeds</TopNavigationLink>
    </TopNavigation>
  }
>
  <Heading level={1}>Beds</Heading>
</SimpleLayout>;
```

- The content is the page's `main` element, up to 1152px wide and at the middle of the page. `content="full"` takes it from edge to edge.
- `skipLabel` is the link past the navigation, in the page's language.
- `TopNavigation` also works in a layout of your own. In a narrow place the sections stand under the name, all of them in sight.

## Authentication layout

`<AuthLayout>` is a page for coming in to an app: to sign in, to get back in, or to take the first steps. What is in it goes on a sheet at the middle of the ink, which is the page's `main`.

```tsx
import { AppName, AuthLayout, Form, Heading, Stack, TopBar } from "@ezolu/inkframe-react";

<AuthLayout
  topBar={
    <TopBar>
      <AppName>{theme.name}</AppName>
    </TopBar>
  }
>
  <Stack render={<Form onFormSubmit={signIn} />}>
    <Heading level={1}>Sign in</Heading>
    ...
  </Stack>
</AuthLayout>;
```

`examples/react/` in InkFrame's repo has the pages of a whole sign-in.

## Tabs, breadcrumbs and pagination

```tsx
import {
  Breadcrumb,
  Breadcrumbs,
  Pagination,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "@ezolu/inkframe-react";

<Breadcrumbs aria-label="Breadcrumbs">
  <Breadcrumb href="/beds">Beds</Breadcrumb>
  <Breadcrumb href="/beds/12" current>
    Bed 12
  </Breadcrumb>
</Breadcrumbs>;

<Tabs defaultValue="about">
  <TabList aria-label="Bed 12">
    <Tab value="about">About</Tab>
    <Tab value="notes">Notes</Tab>
  </TabList>
  <TabPanel value="about">...</TabPanel>
  <TabPanel value="notes">...</TabPanel>
</Tabs>;

<Pagination aria-label="Pages" page={6} pages={12} link={(page) => `?page=${page}`} />;
```

- An arrow key shows the tab it moves to, in the direction that the page has there. `Tabs` has to be told which tab is shown: `defaultValue` names it for the start, or `value` and `onValueChange` keep it in the app. `keepMounted` keeps a panel that is not shown.
- `link` of `Pagination` gives an address, or an element such as `<RouterLink to={...} />`. `labels` has its words in the page's language.

## Light, Dark and System

`<AppearanceSwitch />` lets a person choose, and `useAppearance()` gives the choice and what changes it to a control of your own. Its `labels` and `aria-label` take the page's language.

So that a saved choice is there before the first paint, the `<head>` of the page also needs `appearance-head.js` from `@ezolu/inkframe`, as a plain script: served as a file, or put in the page by the build, as `examples/vite.config.ts` in InkFrame's repo does. `@ezolu/inkframe/base.css` gives the page itself InkFrame's background, text and `color-scheme`. It is optional, but a layout that is a whole page needs it to go up to the edges of the window.
