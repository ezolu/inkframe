# Examples

- `html/`: an app that uses InkFrame without a build step. It links the folder `inkframe/`, which the archive `inkframe-html-<version>.tar.gz` makes when it is unpacked beside it.
- `react/`: the same app in React, with Vite and Tailwind CSS.
- `theme/`: the theme that both apps wear, with its logo. Its `theme.css` is made when they are built.
- `components/<name>/`: one component. `record.ts` describes it (`component-record.ts` says how), and `example.html` (the markup alone) and `example.tsx` show it. A state that needs other markup has a pair of its own, such as `disabled.html` and `disabled.tsx`.
- `generated/records.json`: every record in one file, with the source of its examples. `make generate` writes it.

Both apps hold a name, a button and the appearance switch so far. The icons have component examples alone. `make examples` installs the packed packages into copies of them and serves those. A component's own example is then at `/html/components/<name>/example.html` and `/react/component.html?name=<name>`.
