# Every Lucide icon, drawn in the page

InkFrame's icons are Lucide's, all of them, under Lucide's names. HTML has them as files, `icons/arrow-left.svg`, and React as components, `ArrowLeftIcon` from `@ezolu/inkframe-react/icons`. Both are made from one reading of `lucide-static` in `packages/icons`, so neither can have an icon, or a drawing of one, that the other has not.

- **The SVG is part of the page.** An HTML app puts a file's content in its markup, by hand or from a template. The icon then takes the colour of the text around it and its place in the line, and no request is made for it.
- **An app has only the icons it uses.** In HTML, those are the ones in its markup. In React, each icon is marked as free of side effects, and the app's build leaves out the rest.
- **An icon is hidden from a screen reader until it has a name.** Most stand beside a label that says the same.
- **Which icons are directional is a list kept by hand**, `packages/icons/src/directional.json`: those that point along a line of text, or have a place at one end of it. They carry `data-directional`, and the styles turn them round in a right-to-left page. Clocks, recordings, digits and check marks are the same in every language.
- **Lucide's licence is in the folder of every file that holds an icon**, also where the icons were compiled into a script. A stylesheet with an icon in it names the licence's file in a comment that most builds keep. Packaging a version fails without it.

## Considered options

- **A selection of icons**: less to look through, but every app would soon wait for one that is missing.
- **`lucide-react` as a dependency**: nothing to generate, but HTML would come from another package, the two could be of different versions, and neither knows which icons to turn round.
- **A sprite, or files named in `<use>`**: shorter markup, but a sprite brings every icon to the browser, and files are a request for each.
- **`:dir(rtl)` in the styles**: what the browser itself offers, but Vite's build for older browsers turns it into a list of languages, which is wrong where a part of the page has a direction of its own.

## Consequences

When Lucide renames an icon, the name changes here too, which after the first stable release breaks an app. A new version of Lucide may also bring icons for the list.
