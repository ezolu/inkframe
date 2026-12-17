# @ezolu/inkframe

InkFrame for HTML: the tokens, the prebuilt styles, the fonts, the icons and the optional scripts. It holds the tokens, a button and the appearance switch so far.

| File                    | Holds                                                               |
| ----------------------- | ------------------------------------------------------------------- |
| `inkframe.css`          | The tokens and every component: all that an HTML page loads         |
| `base.css`              | The page itself: its background, text and `color-scheme`. Optional  |
| `appearance-head.js`    | Puts a saved Light or Dark back before the first paint              |
| `appearance`            | Reads, changes and watches the choice, in JavaScript                |
| `components/<name>`     | The script of a component that needs one                            |
| `tokens.css`            | The tokens alone                                                    |
| `components/<name>.css` | One component alone, to load beside `tokens.css`                    |
| `tailwind.css`          | The theme for an app's own Tailwind CSS, which has to be 4 or later |
| `tokens`                | The tokens in JavaScript, with their types                          |

Without Node.js, unpack `inkframe-html-<version>.tar.gz` beside the page. It makes a folder `inkframe/` with the same files, where one component's file is `components/<name>/style.css`.

```html
<link rel="stylesheet" href="inkframe/inkframe.css" />
<button type="button" class="ink-button">Save changes</button>
```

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

The script shows the switch, so nobody meets one that does nothing. The choice stays in the browser, and System removes it.
