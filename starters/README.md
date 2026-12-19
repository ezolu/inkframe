# Starters

Two small apps to copy and make your own, one in HTML and one in React. Each has the same six working screens: signing in, a way back in, a first question, a first screen with nothing in it yet, a table of members with a dialog, and settings with the language and the switch for Light, Dark and System. The pages after signing in wear the Ink Frame.

- `html/`: plain HTML, which needs no build and no Node.js.
- `react/`: React, with Vite and Tailwind CSS.

**Copy one from a release, not from this folder**: `inkframe-starter-html-<version>.tar.gz` or `inkframe-starter-react-<version>.tar.gz` (`docs/adr/0014-a-starter-is-a-part-of-a-release.md`). The HTML one there has InkFrame in it and the styles of its theme. The React one names the exact versions to install. Each has a `README.md` that says how to run it, what is yours and what to replace first. In this folder a starter is its source alone.

When you change one:

- It is complete by itself: nothing in it comes from `examples/`, `tests/` or the other starter.
- Its data, theme and words are copies of those in `examples/`, without the words that it does not use. `starters.test.ts` says when they differ.
- Both must look and say the same, to the pixel. `make test-packed` puts each where the browser checks find it, as its archive has it, and the journeys of `tests/journeys/` run on both.
- It names nothing that is paid for, and only its `package.json` names a version of InkFrame.
- Whoever copied it owns it. Nothing here may depend on them changing their copy when InkFrame does.
