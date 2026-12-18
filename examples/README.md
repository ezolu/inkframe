# Examples

- `html/`: an app that uses InkFrame without a build step. It links the folder `inkframe/`, which the archive `inkframe-html-<version>.tar.gz` makes when it is unpacked beside it.
- `react/`: the same app in React, with Vite and Tailwind CSS.
- `app/`: what both of those share: the one made-up account, and the words in Arabic and Urdu.
- `theme/`: the theme that both apps wear, with its logo. Its `theme.css` is made when they are built, and every page takes the app's name from its `theme.json`. A name is the same in every language.
- `components/<name>/`: one component. `record.ts` describes it (`component-record.ts` says how), and `example.html` (the markup alone) and `example.tsx` show it. A state that needs other markup has a pair of its own, such as `disabled.html` and `disabled.tsx`.
- `generated/records.json`: every record in one file, with the source of its examples. `make generate` writes it.

Both are the same app, for a garden that does not exist. A person signs in at `sign-in.html`, gets a way back in at `recover.html`, answers a first question at `welcome.html` and comes to their settings at `index.html`. The garden's members can be searched and filtered at `members.html`. The account is `ines@example.com` with `marigold-seed`, as the page says. It only shows how the parts work together: no server is asked, nothing is kept but the language and the appearance, and every page opens without signing in. A real app sends the same forms to its own server. `make examples` installs the packed packages into copies of them and serves those. A component's own example is then at `/html/components/<name>/example.html` and `/react/component.html?name=<name>`.
