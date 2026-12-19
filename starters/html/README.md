# Your app, started with InkFrame

Six working screens in plain HTML, to copy into your product and change: signing in, a way back in, a first question, a first screen with nothing in it yet, a table of members, and settings. They work on a phone and at a desk, in Light and Dark, and in English, Arabic and Urdu. The garden and its people are made up, and nothing is sent anywhere.

## Run it

It needs no build and no Node.js. Serve this folder with any file server, since a browser does not load a page's scripts from `file://`:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/sign-in.html. The account is `ines@example.com` with `marigold-seed`. It only shows how the parts work together: every page opens without signing in, and nothing is kept but the language and the appearance.

## What is yours

Everything, except the folder `inkframe/`. That is InkFrame itself, of the version in `inkframe/VERSION`: its styles, fonts, icons and scripts, which your app serves itself.

**To update InkFrame**, replace the folder `inkframe/` as a whole with the one in `inkframe-html-<version>.tar.gz`, and change nothing in it yourself. No update changes your screens, your words, your data or your theme. Read the release notes for what a new version asks of you, and make your theme's styles again with it (below).

| File                                           | Holds                                                                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `sign-in.html`, `recover.html`, `welcome.html` | The pages before someone is in                                                                              |
| `beds.html`, `members.html`, `index.html`      | The pages after that, in the Ink Frame: the empty state, the table and the settings                         |
| `theme/`                                       | Your name, logo, accent and fonts in `theme.json`, and `theme.css`, which is made from it                   |
| `app/words.json`                               | Every text in Arabic and Urdu, under its English                                                            |
| `app/account.json`, `app/members.json`         | The made-up person and members. `members.html` writes the members out, as your server would                 |
| `language.js`                                  | Keeps the name in each page that of your theme, and the page in the chosen language, until your server does |
| `toast.js` and the script named after a page   | What that page does                                                                                         |
| `app.css`                                      | Your own styles                                                                                             |

## Replace these first

1. **The theme.** Put your name, logo, accent and fonts in `theme/theme.json`, and your logo's files beside it. The name is written beside each logo in the pages too, for someone without scripts: change it there as well. `accent` is one colour as `#rrggbb`, and `fonts` may name a family for `heading`, `body` and `code`, or `"system"`. Then make `theme/theme.css` again, on any computer that has Node.js 24, and commit it:

   ```bash
   node inkframe/theme-cli.js theme/theme.json
   ```

   Without Node.js, the theme builder of InkFrame's catalogue makes the same file to download. A font family that you name is yours to serve, with its `@font-face` in `app.css`.

2. **Signing in.** `sign-in.js` and `recover.js` pretend. Send their forms to your server, take out the account that the pages show, and delete `app/account.json`. Have the server check who is asking before it sends any page after that.
3. **The words.** Change them in the pages, and their translations in `app/words.json`, which needs each text of a page exactly as the page has it. Have someone who reads Arabic or Urdu look at them. Once your server sends a page in the person's language, with `lang` and `dir` on its `html` element, take `language.js` out of the pages. `toast.js`, `members.js` and `recover.js` still ask it for the few texts that they write, so give them those another way before you delete it.
4. **The data.** Have your templates write the rows of `members.html`, and let `members.js` load them from your server, where it now waits for nothing.

## Into your own templates

Take one page at a time. Each is complete HTML, so your template language can have any part of it: what the pages share (the `head`, the sidebar, the top bar and the dock) is the first to put in a layout. Keep the sections of the sidebar and the dock the same, with `aria-current="page"` on the open one.

Each page loads `inkframe/inkframe.css`, `inkframe/base.css`, your theme and only the scripts of the controls that are on it. Links, navigation and fields work without any of them. When you add a component, the catalogue says whether it has a script.

## Licences

What came with this folder is under the MIT licence in `LICENSE.md`, and the fonts and icons under their makers', in `inkframe/`. Your own code is under whatever licence you choose.
