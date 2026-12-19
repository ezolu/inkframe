# Your app, started with InkFrame

A small app in React and TypeScript, with Vite and Tailwind CSS, to copy and make your own. It runs as it is, with made-up people and no server.

| Page           | Screen                                                                            |
| -------------- | --------------------------------------------------------------------------------- |
| `sign-in.html` | Signing in                                                                        |
| `recover.html` | A way back in                                                                     |
| `welcome.html` | The first question to someone new                                                 |
| `beds.html`    | The first screen, with nothing in it yet                                          |
| `members.html` | A table to search and filter, with a dialog to invite someone                     |
| `index.html`   | The person's settings, with the language and the choice of Light, Dark and System |

It is in English, Arabic and Urdu, and turns round for the two that are read from right to left.

## Run it

```sh
pnpm install
pnpm run dev    # then open /sign-in.html at the address it gives
pnpm run check  # the types
pnpm run build  # the pages to serve, in dist/
```

Both InkFrame packages have to be where pnpm can find them. Until they are on npm, they are two files of the release that this folder came from, and InkFrame's own `README.md` says how to try those.

The first install writes `pnpm-lock.yaml`. Commit it, but not one that names a file on your computer. The built pages ask no other server for anything: the fonts are among their files.

## What to replace first

1. **The theme.** `theme/theme.json` holds your app's name, its logo, its accent and, if you give them, its fonts. A font family that you name is yours to serve, with its `@font-face` in `src/app.css`. Put your own logo files beside it. `pnpm run theme` makes `theme/theme.css` from it, and `dev` and `build` do so too. It refuses colours without enough contrast.
2. **The name in `package.json`**, and its version and licence.
3. **Signing in.** `src/sign-in.tsx`, `src/recover.tsx` and `src/welcome.tsx` ask no server, and every page opens without signing in. Send their forms to yours, and take out `app/account.json` with its example password. `src/parts.tsx` and `src/settings.tsx` import it too, for the example address and the person's name.
4. **The words.** A text is in English in the page and in the other languages in `app/words.json`. `src/language.ts` has the list of languages.
5. **The data.** `app/members.json` stands in for what your server answers. `fetchMembers` in `src/members.tsx` is where you ask for it.

The sections of the navigation are in `src/parts.tsx`. For a new page, put its HTML file beside the others, with the script that draws it in `src/`. The build finds it by itself.

## What is yours, and what an update changes

Every file here is yours: the screens, the words, the data and the theme. InkFrame itself is in the two packages, `@ezolu/inkframe` and `@ezolu/inkframe-react`, and `package.json` names one exact version of them. To update, change both numbers to the same new version, run `pnpm install`, and read that version's notes. An update changes `package.json` and the lockfile, and none of your screens.

## Screens of an add-on

Tailwind CSS makes only the classes that it finds in the files it reads: this folder, without `node_modules`. So the classes that only an add-on uses are missing from the build until `src/app.css` names the add-on, from that file. Put the line below its `@import` lines, under the comment that shows it:

```css
/* A package that is installed. */
@source "../node_modules/your-add-on";
/* Or a folder beside this one. */
@source "../../your-add-on/src";
```

Then give its screen a page here, as for any new page. The styles of InkFrame's own components are always all there, so those need no line. The add-on should name InkFrame and React as `peerDependencies`, so that the app has each of them once.

## Licence

What came from InkFrame is under the MIT licence, in `LICENSE.md`: keep that file. Your own code has the licence that you give it.
