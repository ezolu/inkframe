# The app serves every font, and a page asks for those it needs

InkFrame comes with four fonts, all under the SIL Open Font License: Bricolage Grotesque for headings, Instrument Sans for text and controls, Geist Mono for code, and Noto Sans Arabic for the Arabic and Urdu of all three. Their files are in `fonts/`, beside the stylesheet that names them, so an app serves them itself and no reader's browser meets a third party.

- **The letters on a page decide what is fetched.** Each `@font-face` says which characters its file has, and a browser asks for a file once it has one of those to draw. Noto Sans Arabic is the largest by far, and a page with no Arabic script on it never asks for it. Nothing has to be loaded, switched on or told which language it is, and a customer's Arabic name in an English page is drawn in the right font too.
- **The list of Arabic characters is our own.** The one that comes with the files also has hyphens, marks and the signs that join emoji, which English pages hold.
- **The files come from Fontsource**, as dependencies of the build alone: one file for every weight, for Latin letters and for the accented ones. InkFrame's packages hold copies, each family in a folder with its licence.
- **A theme with the system's fonts asks for nothing.** The families are then named nowhere. A family that an app brings has Noto Sans Arabic behind it, so that Arabic looks the same in the whole app.
- **The fonts are in `inkframe.css`**, like everything an HTML page needs. An app's build renames and copies the files as it does its own.

## Considered options

- **A stylesheet for Arabic that an app loads by the page's language**: one thing more for each app to get right, and wrong as soon as a page holds names or messages in another language.
- **A package of its own for the fonts**: smaller packages for an app that has its own fonts, but HTML apps would unpack two archives, and the versions could differ. Files that nobody asks for cost a reader nothing.
- **Noto Nastaliq Urdu for Urdu**: the hand that readers of Urdu know from print. Its lines are nearly twice as high, so no control would keep its height.

## Consequences

The fonts are shown by `swap`: text is there at once in the system's font, and moves a little when InkFrame's arrives. An app that minds preloads the files of its first screen. Letters that the fonts do not have, such as Greek or Cyrillic, come from the system's.
