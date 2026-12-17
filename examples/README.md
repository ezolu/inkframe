# Examples

- `html/`: an app that uses InkFrame without a build step. It links the folder `inkframe/`, which the archive `inkframe-html-<version>.tar.gz` makes when it is unpacked beside it.
- `react/`: the same app in React, with Vite and Tailwind CSS.
- `components/<name>/`: one component, as `example.html` (the markup alone) and `example.tsx`.

Both apps hold one button so far. `make examples` installs the packed packages into copies of them and serves those. A component's own example is then at `/html/components/<name>.html` and `/react/component.html?name=<name>`.
