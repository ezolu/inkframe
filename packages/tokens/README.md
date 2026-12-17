# @ezolu/inkframe-tokens

The design tokens of InkFrame: the one source of its colours, type, spacing and motion, which every other package is generated from. It stays inside this repo, and what it generates ships in `@ezolu/inkframe`.

Each file of `src/`, such as `color.json`, is one group. A token says what it is for, and has one `value`, or a `light` and a `dark` one. `"tailwind"` names the Tailwind theme namespace that the group joins, or is `null` where Tailwind has none. `make generate` writes the rest:

| From `primary` in `color.json` |                                        |
| ------------------------------ | -------------------------------------- |
| CSS                            | `--ink-color-primary`                  |
| Tailwind                       | `--color-primary`, and so `bg-primary` |
| TypeScript                     | `tokens["color-primary"]`              |
