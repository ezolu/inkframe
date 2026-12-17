# @ezolu/inkframe-icons

The icons of InkFrame: every icon of [Lucide](https://lucide.dev/icons), read from `lucide-static`. It stays inside this repo. `packages/core` makes the SVG files from it and `packages/react` the components, when `make generate` runs.

`src/directional.json` names the icons that are turned round in a right-to-left page. After an update of `lucide-static`, look through its new icons for more: those that point along a line of text, such as an arrow, or have a place at one end of it, such as a side panel. Leave out clocks, play buttons, digits and check marks (`docs/adr/0008-every-lucide-icon-drawn-in-the-page.md`).
