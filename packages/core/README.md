# @ezolu/inkframe

InkFrame for HTML: the tokens, the prebuilt styles, the fonts, the icons and the optional scripts of all 64 components, under the MIT licence. An app serves every file itself, and nothing comes from a third party.

```bash
npm install --save-exact @ezolu/inkframe
```

The [catalogue](https://inkframe.ezolu.com) has every component of each stable version, with examples to try and to copy, its states, its keyboard and how to use it well. `catalogue.json` in this package holds the same for a tool or a coding agent, offline. This page covers the foundations and the first controls: the theme, the fonts, languages, the layouts and the appearance.

| File                    | Holds                                                               |
| ----------------------- | ------------------------------------------------------------------- |
| `inkframe.css`          | The tokens, the fonts and every component: all that a page loads    |
| `base.css`              | The page itself: background, text, `color-scheme`, room. Optional   |
| `appearance-head.js`    | Puts a saved Light or Dark back before the first paint              |
| `appearance`            | Reads, changes and watches the choice, in JavaScript                |
| `theme-cli.js`          | Makes an app's styles from its theme. With npm: `inkframe-theme`    |
| `theme`                 | The same in JavaScript, in Node.js or in a browser                  |
| `announce`              | Has a screen reader say something, in JavaScript                    |
| `components/<name>`     | The script of a component that needs one                            |
| `icons/<name>.svg`      | One icon, to put in the markup (below)                              |
| `fonts.css`             | The fonts alone, whose files are in `fonts/`                        |
| `tokens.css`            | The tokens alone, with those that differ on the navigation's ink    |
| `components/<name>.css` | One component alone, to load beside `tokens.css` and `fonts.css`    |
| `tailwind.css`          | The theme for an app's own Tailwind CSS, which has to be 4 or later |
| `tokens`                | The tokens in JavaScript, with their types                          |

Without Node.js, unpack `inkframe-html-<version>.tar.gz` beside the page. It makes a folder `inkframe/` with the same files, where one component's file is `components/<name>/style.css`.

```html
<link rel="stylesheet" href="inkframe/inkframe.css" />
<button type="button" class="ink-button">Save changes</button>
```

## An app's theme

One JSON file makes InkFrame an app's own: its name, logo, accent and fonts. Keep it in the app's repo, such as in `theme/theme.json`:

```json
{
  "name": "Tansy Lane",
  "logo": { "light": "logo.svg", "dark": "logo-dark.svg" },
  "accent": "#0f766e",
  "fonts": { "heading": "Fraunces", "body": "system" }
}
```

| Field    | Holds                                                                                                                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`   | The app's name. The one field that every theme needs                                                                                                                                                                                     |
| `logo`   | The mark beside the name, without the name in it: a file the app serves, addressed from `theme.css`, or a `data:image/` address. Either one, or a pair: `light` for light surfaces, `dark` for dark ones                                 |
| `accent` | The colour of the main action, as `#rrggbb`. In Light it is used exactly, and Dark has a lighter one made from it. To choose both, give a pair of `light` and `dark`                                                                     |
| `fonts`  | For any of `heading`, `body` and `code`: `"system"` for the fonts of the person's computer, or the name of one family. The app serves that family and has its `@font-face`. Noto Sans Arabic and then the system's fonts stand in for it |

Any other field is refused, so that a slip of the pen is noticed. What is left out stays as InkFrame has it.

Make the stylesheet from it, and again whenever the theme changes:

```bash
npx inkframe-theme theme/theme.json             # from the npm package
node inkframe/theme-cli.js theme/theme.json     # from the archive
```

That writes `theme/theme.css`, or the file named after the theme. It is plain CSS. Commit it, and load it beside InkFrame's styles:

```html
<link rel="stylesheet" href="inkframe/inkframe.css" />
<link rel="stylesheet" href="theme/theme.css" />
```

The command needs Node.js 24 on one computer, once. The app needs it neither to build nor to run. The styles hold the accent with its hover, pressed, soft, link and focus shades and the text on them, in Light and in Dark, the fonts and the logo. The status colours and the colour of what deletes never change.

Nothing is made from an accent that is unsafe. The command fails, and names each pair of colours that is too close:

```
theme/theme.json: nothing is made, since these colours are too close to be told apart:
  light: primary on background has 1.47:1, needs 3:1
```

Choose a darker accent for Light, or a lighter one for Dark. Only the accent itself and the text on it can fail, since the other shades are made to pass.

The name is text, so a page writes it out, from the theme's file where the server can read it. The logo beside it comes with the styles:

```html
<a class="ink-app-name" href="/"><span class="ink-app-name-logo"></span>Tansy Lane</a>
```

In JavaScript, `@ezolu/inkframe/theme` has the parts of the command: `themeProblems` checks the format, `contrastProblems` the colours, `themeColors` gives the colours and `themeCss` the stylesheet.

## Fonts, languages and reading direction

Headings are in Bricolage Grotesque, text and controls in Instrument Sans, and code in Geist Mono. Arabic and Urdu are in Noto Sans Arabic. Your app serves them all from `fonts/`, beside `inkframe.css`, and nothing comes from a third party. Keep the `LICENSE` in each folder with its files.

A browser asks for a font once the page shows its letters. So a page with no Arabic script on it never asks for Noto Sans Arabic, and you need not choose by language. A theme with `"system"` for all three asks for no font.

Text is there at once in a system font, and changes when the font arrives. To have that happen sooner, preload the file of the text in the first screen:

```html
<link
  rel="preload"
  href="inkframe/fonts/instrument-sans/instrument-sans-latin.woff2"
  as="font"
  type="font/woff2"
  crossorigin
/>
```

Give each page its language and the direction that goes with it. Everything then starts at the right edge in Arabic and Urdu, and their lines are higher:

```html
<html lang="ar" dir="rtl">
```

One part can have a direction of its own. An email address or a phone number is read from left to right in every language:

```html
<input class="ink-input" type="email" dir="ltr" />
<p class="ink-text">اتصل بنا على <bdi dir="ltr">+44 20 7946 0018</bdi></p>
```

Where you do not know the language, such as a name that a customer typed, write `dir="auto"`.

## Headings, text, links and code

```html
<h1 class="ink-heading">Orders</h1>
<p class="ink-text">
  A parcel can wait. <a class="ink-link" href="/waiting">How long we keep it</a>
</p>
<p class="ink-text" data-tone="muted">The key needs <code class="ink-code">orders:read</code></p>
<a class="ink-link" data-standalone href="/recover">Forgot your password?</a>
```

- **A heading** is as large as its level: 28px for `h1`, 20px for `h2` and 16px for the others. `data-size` of `page`, `section` or `part` gives any level another of those sizes.
- **Text** is 14px, or 13px and 16px with `data-size="small"` and `data-size="large"`.
- **A link** has the type of its sentence. With `data-standalone` it is for a line of its own, where a finger can hit it within 44px.
- **None of them has a margin**, so that what they are in decides the space between them.

## Icons

Every icon of [Lucide](https://lucide.dev/icons) is a file in `icons/`, under the name it has there. Put the file's content in the page, by hand or from your templates:

```html
<button type="button" class="ink-button">
  Next step
  <svg class="ink-icon" data-directional="" aria-hidden="true" ...>...</svg>
</button>
```

- **Colour**: that of the text around it. An `<img>` with the file as its source would not have it.
- **Size**: 16px. `data-size="compact"` makes it 14px and `data-size="comfortable"` 20px.
- **Name**: none, so a screen reader passes it by. An icon that says something no text does needs one: put `role="img" aria-label="Arrived"` in place of `aria-hidden="true"`.
- **Direction**: an arrow, and any other icon with `data-directional`, is turned round where the nearest `dir` is `rtl`. `dir="auto"` does not turn it.

The page asks for no file, so the folder `icons/` need not be served. If you do serve or copy it, keep `icons/LICENSE` with it. That licence also covers the icon of an error, which is in `inkframe.css` itself. If your app lists the licences of what it is made from, add it there.

## Buttons

`data-variant` is `primary`, `quiet` or `destructive`, and `data-size` is `compact`, `default` or `comfortable`: 32px, 36px or 44px. Without them, a button is primary and 36px.

```html
<button type="button" class="ink-button" data-variant="quiet">Keep as draft</button>
<button type="button" class="ink-button" data-variant="destructive">Delete page</button>
```

An icon button is an `ink-button` too. It has to have an `aria-label`, which is all that a screen reader says of it. A button group joins buttons on one line, and has a name as well:

```html
<div role="group" aria-label="Page" class="ink-button-group">
  <button type="button" class="ink-button" data-variant="quiet">Copy</button>
  <button type="button" class="ink-button" data-variant="quiet">Move</button>
  <button type="button" class="ink-button ink-icon-button" data-variant="quiet" aria-label="Print">
    <svg class="ink-icon" aria-hidden="true" ...>...</svg>
  </button>
</div>
```

With `components/button/script.js`, as a module, a button shows that what it started is still going on, has a screen reader say so, and cannot be pressed again meanwhile. Where it sends a form, `data-loading-label` is enough, in the page's words:

```html
<button type="submit" class="ink-button" data-loading-label="Saving">Save changes</button>
```

It does not start when your own script stops the form with `preventDefault()`. Then, and for anything else, start and end it yourself:

```js
import { setLoading } from "/inkframe/components/button/script.js";

setLoading(button, true, "Saving");
await save();
setLoading(button, false);
```

## Fields

A field holds a label, a control, and its help and error when it has any. The control is an `ink-input`, an `ink-textarea` or an `ink-select`, and `data-size` is `compact`, `default` or `comfortable`.

```html
<div class="ink-field">
  <label class="ink-field-label" for="email">Email address</label>
  <input
    class="ink-input"
    id="email"
    name="email"
    type="email"
    required
    data-size="comfortable"
    data-value-missing="Enter your email address"
    data-type-mismatch="Enter a full email address, such as sofia@example.com"
    aria-describedby="email-help"
  />
  <p class="ink-field-help" id="email-help">We send your receipts here</p>
</div>
```

With `components/field/script.js`, as a module, an error appears under the control instead of in the browser's bubble: when the form is sent too early, or when a person leaves a field they have changed. It goes when they correct the value. The words are in an attribute for each reason that `ValidityState` names, and the browser's own are used where there is none.

A server that finds something wrong writes the same markup as the script does. It also works without the script, until the form is sent again:

```html
<input class="ink-input" id="email" aria-invalid="true" aria-describedby="email-help email-error" />
<p class="ink-field-help" id="email-help">We send your receipts here</p>
<p class="ink-field-error" id="email-error" role="alert">We do not know this address</p>
```

A script of your own that finds something wrong, such as one that asks a server, tells the browser. The error then appears in the field, which gets the focus:

```js
password.setCustomValidity("This password is not right");
password.reportValidity();
```

The form is not sent again until you take it back with `setCustomValidity("")`, as soon as a value changes.

An input of type `email`, `tel` or `url` is written from left to right in every language, and stands at the side where the page starts. `dir="ltr"` does the same for another value, such as a code.

## Choices

A checkbox (`ink-checkbox`) or a switch (`ink-switch`, with `role="switch"`) goes in a field, after its label like any control. It is drawn before the label, and the label is a part of what a finger can hit.

```html
<div class="ink-field">
  <label class="ink-field-label" for="summary">Send me a weekly summary</label>
  <input class="ink-checkbox" type="checkbox" id="summary" name="summary" />
</div>
```

Several choices share a label, help and an error: the field is then a `fieldset`, its label a `legend`, and each choice an `ink-choice`. Radios need `role="radiogroup"` on the fieldset. Checkboxes do without it.

```html
<fieldset
  class="ink-field"
  role="radiogroup"
  aria-required="true"
  aria-describedby="delivery-help"
  data-value-missing="Pick how we should send it"
>
  <legend class="ink-field-label">How should we send it?</legend>
  <p class="ink-field-help" id="delivery-help">We pack every order by hand</p>
  <div class="ink-choice">
    <label class="ink-field-label" for="door">To your door</label>
    <input class="ink-radio" type="radio" id="door" name="delivery" value="door" required />
  </div>
  <div class="ink-choice">
    <label class="ink-field-label" for="shop">To a shop near you</label>
    <input class="ink-radio" type="radio" id="shop" name="delivery" value="shop" required />
  </div>
</fieldset>
```

They are the browser's own controls, and are sent with a form without any script. With `components/field/script.js` the error of a group works as that of a field, and any of its choices takes it away.

In a page that reads from right to left, the left arrow goes to the next radio. Safari's own radios do not turn round, so load `components/radio/script.js`, as a module, in an app with such a language.

HTML has no attribute for a checkbox that is partly selected. Write `data-indeterminate` on it and load `components/checkbox/script.js`, as a module, or set its `indeterminate` property in a script of your own.

## Layout

Six classes arrange a page, with no script and no spacing of your own. Each looks at the room it has and not at the screen, so the same markup works across a page and in a narrow column.

| Class             | Does                                                        | Options                                                                                                                           |
| ----------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `ink-container`   | Keeps a page's content to 768px, at the middle of its place | `data-size`: `narrow` (480px), `wide` (1152px)                                                                                    |
| `ink-stack`       | Puts parts under each other, or in a row that wraps         | `data-direction="row"`, `data-gap`, `data-align`: `start`, `center`, `end`, `stretch`, `data-justify`: `center`, `end`, `between` |
| `ink-grid`        | Lines up parts in as many columns as fit, of 240px or more  | `data-size`: `narrow` (160px), `wide` (320px), `data-gap`                                                                         |
| `ink-card`        | A surface with a fine line round it                         |                                                                                                                                   |
| `ink-divider`     | A fine line, on an `hr`                                     | `aria-orientation="vertical"`, in a row                                                                                           |
| `ink-split-panel` | Two panes side by side, or stacked under 640px              | `data-wider`: `start`, `end`, `data-gap`                                                                                          |

`data-gap` is 1, 2, 3, 4, 6, 8 or 12, in steps of 4px, and 4 (16px) when it is left out. It is all the space between two parts: their own margins above and below are taken away.

```html
<main class="ink-container" data-size="wide">
  <div class="ink-stack" data-gap="6">
    <h1>Beds</h1>
    <ul class="ink-grid" role="list">
      <li class="ink-card">Tomatoes</li>
      <li class="ink-card">Beans</li>
    </ul>
  </div>
</main>
```

## The Ink Frame

A whole page: the app's navigation on ink around a rounded sheet. From 768px it is a column of 264px beside the sheet. Below that it is a bar at the top and a dock at the bottom. It needs no script.

```html
<body>
  <div class="ink-app-frame">
    <a class="ink-app-frame-skip" href="#content">Skip to content</a>
    <header class="ink-sidebar">
      <a class="ink-app-name" href="/"><span class="ink-app-name-logo"></span>Tansy Lane</a>
      <nav class="ink-sidebar-nav" aria-label="Main">
        <ul role="list">
          <li>
            <a class="ink-sidebar-item" href="/beds" aria-current="page"
              ><svg class="ink-icon" aria-hidden="true" ...>...</svg>Beds</a
            >
          </li>
        </ul>
      </nav>
    </header>
    <header class="ink-top-bar">
      <a class="ink-app-name" href="/"><span class="ink-app-name-logo"></span>Tansy Lane</a>
    </header>
    <main class="ink-app-frame-sheet" id="content" tabindex="-1">
      <div class="ink-container" data-size="wide">...</div>
    </main>
    <nav class="ink-dock" aria-label="Main">
      <ul role="list">
        <li>
          <a class="ink-dock-item" href="/beds" aria-current="page"
            ><svg class="ink-icon" aria-hidden="true" ...>...</svg>Beds</a
          >
        </li>
      </ul>
    </nav>
  </div>
</body>
```

- **Order**: keep the parts in this one. Tab then goes in the order that is seen, and each part is there on its own side of 768px alone.
- **Sections**: your app writes them in the sidebar and in the dock, and puts `aria-current="page"` on the open one. A dock has room for five.
- **Scrolling**: the page scrolls, not the sheet. Put the frame in nothing that has `overflow: hidden`.
- **Edges**: load `base.css`. It takes away the margin of the `body`, and puts ink past the ends of the page. To go up to the edges of a phone, add `viewport-fit=cover` to the page's viewport. The frame keeps clear of the notch and of the line at the bottom.
- **On the ink** the logo is the one for dark surfaces, in Light too, and quiet buttons have the colours of the ink.

## Simple layout

For an app with few sections: the navigation at the top, and the content under it. The content is up to 1152px wide and at the middle of the page. With `data-content="full"` on the layout it goes from edge to edge, and the navigation lines up with it either way.

```html
<div class="ink-simple-layout">
  <a class="ink-simple-layout-skip" href="#content">Skip to content</a>
  <header class="ink-top-navigation">
    <a class="ink-app-name" href="/"><span class="ink-app-name-logo"></span>Tansy Lane</a>
    <nav aria-label="Main">
      <ul role="list">
        <li><a class="ink-top-navigation-link" href="/beds" aria-current="page">Beds</a></li>
        <li><a class="ink-top-navigation-link" href="/seeds">Seeds</a></li>
      </ul>
    </nav>
    <div class="ink-top-navigation-end">...</div>
  </header>
  <main id="content" tabindex="-1" class="ink-simple-layout-content">...</main>
</div>
```

- **The first link** goes past the navigation, and is seen only while the keyboard is on it.
- **The navigation** needs no script and works in a layout of your own too. In a place of less than 640px the sections stand under the name, all of them in sight. `--ink-top-navigation-width` says how wide what is in it gets.
- **The logo** is the theme's one for dark surfaces, also in Light, since the navigation is ink in both. Quiet buttons have the colours of the ink.

## Authentication layout

A page for coming in to an app: to sign in, to get back in, or to take the first steps. One form is on a sheet at the middle of the ink. Below 768px the sheet goes to the edges of the screen. It needs no script of its own.

```html
<div class="ink-auth-layout">
  <header class="ink-top-bar">
    <span class="ink-app-name"><span class="ink-app-name-logo"></span>Tansy Lane</span>
  </header>
  <main class="ink-auth-layout-sheet">
    <form method="post" action="/sign-in" class="ink-stack">
      <h1 class="ink-heading">Sign in</h1>
      <div class="ink-field">...</div>
      <button type="submit" class="ink-button" data-size="comfortable">Sign in</button>
    </form>
  </main>
</div>
```

`examples/html/` in InkFrame's repo has the pages of a whole sign-in.

## Tabs, breadcrumbs and pagination

Each works in any layout, and changes by the room it has. `aria-current="page"` marks the page that is open.

```html
<div class="ink-tabs">
  <div role="group" aria-label="Bed 12" class="ink-tab-list">
    <a class="ink-tab" href="#about">About</a>
    <a class="ink-tab" href="#notes">Notes</a>
  </div>
  <section id="about" class="ink-tab-panel">...</section>
  <section id="notes" class="ink-tab-panel">...</section>
</div>
```

Tabs are links to parts of the page, and `components/tabs/script.js`, as a module, makes them tabs with their arrow keys. Without scripts every part is there to be read. The address may name the part that is shown first, as in `/beds/12#notes`. Call `setUpTabs(element)` of that module for tabs that you add later. A form that is sent with something wrong in a panel that is not shown brings that panel forward.

```html
<nav aria-label="Breadcrumbs" class="ink-breadcrumbs">
  <ol role="list">
    <li><a class="ink-breadcrumb" href="/beds">Beds</a></li>
    <li><a class="ink-breadcrumb" href="/beds/12" aria-current="page">Bed 12</a></li>
  </ol>
</nav>
```

```html
<nav aria-label="Pages" class="ink-pagination">
  <ul role="list">
    <li><a class="ink-pagination-link" href="?page=5" rel="prev">...Previous</a></li>
    <li>
      <a class="ink-pagination-link" href="?page=1" aria-label="Page 1"><span>1</span></a>
    </li>
    <li aria-hidden="true">…</li>
    <li>
      <a class="ink-pagination-link" href="?page=6" aria-current="page" aria-label="Page 6 of 12"
        ><span>6</span></a
      >
    </li>
    <li><a class="ink-pagination-link" href="?page=7" rel="next">Next...</a></li>
  </ul>
</nav>
```

Pagination in a place of less than 560px shows the page before, the one after and, between them, the `aria-label` of the open one. The arrows are the icons `chevron-left` and `chevron-right`.

## Light, Dark and System

The tokens follow the system's appearance with no script. To let a person choose, load `appearance-head.js` in the `<head>` of every page, before the styles and with no `defer`, `async` or `type="module"`. Put the switch where it belongs, such as on a settings page, with its script:

```html
<head>
  <script src="inkframe/appearance-head.js"></script>
  <link rel="stylesheet" href="inkframe/inkframe.css" />
  <link rel="stylesheet" href="inkframe/base.css" />
  <script type="module" src="inkframe/components/appearance-switch/script.js"></script>
</head>
```

```html
<div role="radiogroup" aria-label="Appearance" class="ink-appearance-switch" hidden>
  <label><input type="radio" name="appearance" value="light" />Light</label>
  <label><input type="radio" name="appearance" value="dark" />Dark</label>
  <label><input type="radio" name="appearance" value="system" />System</label>
</div>
```

The script shows the switch, so nobody meets one that does nothing. Call `setUpAppearanceSwitch(element)` of that module for a switch that you add later. The choice stays in the browser, and System removes it.
