# A theme is one file, made into plain CSS

An app sets its name, logo, accent and fonts in one JSON file. A command turns that into a stylesheet, which an HTML app and a React app load in the same way. An app in any language can read the file for its name, and needs no Node.js once the stylesheet is made.

- **The accent is used exactly as it is given**, in Light, as the colour of the main action. Nobody finds their brand's colour quietly changed. What is made around it (hover, pressed, soft, link and focus shades, the text on them, and the accent for Dark) is moved in lightness until it passes, at the same hue.
- **An unsafe accent is therefore an error, and not a warning.** Each failing pair is named with its ratio and its target, and nothing is written. The pairs are those that InkFrame's own colours are held to.
- **An accent may be a pair**, for an app that has a colour of its own for dark surfaces. The navigation is ink in both appearances, so it always has the one for Dark.
- **Shades are worked out in OKLCH**, where one step of lightness looks the same in every hue.
- **The stylesheet is in no cascade layer**, so it wins over InkFrame's whichever is loaded first.
- **The logo is in the stylesheet too**, behind an empty element beside the name, so that it can follow Light and Dark with no script and its address is written once. The name is text, for a screen reader and for translation.
- **The generator and its checks use nothing of Node.js**, so that a page can show a theme while it is being chosen. Only the command reads and writes files.

## Considered options

- **A provider in React that takes the theme**: no file to make, but the colours would arrive with the app's script, after the first paint, and HTML would need a second way.
- **Any accent, moved until it passes**: never an error, but the app's colour is then not the one that was asked for, and nobody is told.
- **CSS that works the shades out in the browser**, with `color-mix()` or relative colours: no command, but nothing could check their contrast before a person meets them.

## Consequences

Some well-known brand colours, such as a bright orange or yellow, are refused for Light. The app gives a darker one of the same hue as its accent, and keeps the bright one for its logo.
