# @ezolu/inkframe

InkFrame for HTML: the tokens, the prebuilt styles, the fonts, the icons and the optional scripts. It holds the first tokens and one button so far.

| File                    | Holds                                                               |
| ----------------------- | ------------------------------------------------------------------- |
| `inkframe.css`          | The tokens and every component: all that an HTML page loads         |
| `tokens.css`            | The tokens alone                                                    |
| `components/<name>.css` | One component alone, to load beside `tokens.css`                    |
| `tailwind.css`          | The theme for an app's own Tailwind CSS, which has to be 4 or later |
| `tokens`                | The tokens in JavaScript, with their types                          |

Without Node.js, unpack `inkframe-html-<version>.tar.gz` beside the page. It makes a folder `inkframe/` with the same files, where one component's file is `components/<name>/style.css`.

```html
<link rel="stylesheet" href="inkframe/inkframe.css" />
<button type="button" class="ink-button">Save changes</button>
```
