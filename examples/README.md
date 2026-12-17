# Examples

- `html/`: an app that uses InkFrame without a build step. It links the `dist/` folder of `@ezolu/inkframe`, copied beside it as `inkframe/`.
- `react/`: the same app in React, with Vite and Tailwind CSS.
- `components/<name>/`: one component, as `example.html` (the markup alone) and `example.tsx`.

Both apps hold a button and the appearance switch so far. `make examples` installs the packed packages into copies of them and serves those. A component's own example is then at `/html/components/<name>.html` and `/react/component.html?name=<name>`.
