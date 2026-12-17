# @ezolu/inkframe

InkFrame for HTML: the tokens, the prebuilt styles, the fonts, the icons and the optional scripts. It holds the tokens, a button, form fields and the appearance switch so far.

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
