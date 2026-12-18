# @ezolu/inkframe-tokens

The design tokens of InkFrame: the one source of its colours, type, spacing and motion, which every other package is generated from. It stays inside this repo, and what it generates ships in `@ezolu/inkframe`.

Each file of `src/`, such as `color.json`, is one group. A token says what it is for, and has one `value`, or a `light` and a `dark` one. A timing also has a `reduced` one, for a person who asks for less motion. `"tailwind"` names the Tailwind theme namespace that the group joins, or is `null` where Tailwind has none. `make generate` writes the rest:

| From `primary` in `color.json` |                                        |
| ------------------------------ | -------------------------------------- |
| CSS                            | `--ink-color-primary`                  |
| Tailwind                       | `--color-primary`, and so `bg-primary` |
| TypeScript                     | `tokens["color-primary"]`              |

| Group                        | Holds                                                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `color`                      | Surfaces, text, actions, the status colours and the ink of the navigation. A name that shadcn/ui has is used as it uses it: `accent` is the surface of a row under the pointer, not the app's accent, which is `primary` |
| `space`                      | The 4px scale with half steps: `--ink-space-1-5` is 6px. Tailwind has the same scale of its own                                                                                                                          |
| `size`                       | The three heights of a control, and the least touch target                                                                                                                                                               |
| `radius`, `border`, `shadow` | Shapes and edges. What lies on the page has a fine border, and only what floats has a shadow                                                                                                                             |
| `motion`                     | The three timings                                                                                                                                                                                                        |
| `font`                       | The typefaces                                                                                                                                                                                                            |

`src/pairs.ts` lists which colours meet and the contrast each pair needs, in both appearances. A new colour fails `color.test.ts` until it is in a pair. An app's theme is held to the same pairs. Colours are opaque, so that their contrast is the same on every surface.
