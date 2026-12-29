# The catalogue's metadata

Every release of InkFrame describes itself in `catalogue.json`, for tools and coding agents to read offline, and for the catalogue to draw its pages from. It is the same file in both packages, the HTML archive and the catalogue (`docs/adr/0013-every-part-of-a-release-carries-its-catalogue.md`, narrowed by `docs/adr/0014-a-starter-is-a-part-of-a-release.md`):

| Part                                  | Where                                                    |
| ------------------------------------- | -------------------------------------------------------- |
| `@ezolu/inkframe`                     | `@ezolu/inkframe/catalogue.json` (`dist/catalogue.json`) |
| `@ezolu/inkframe-react`               | `@ezolu/inkframe-react/catalogue.json`                   |
| `inkframe-html-<version>.tar.gz`      | `inkframe/catalogue.json`, beside `VERSION`              |
| `inkframe-catalogue-<version>.tar.gz` | `catalogue/catalogue.json`, beside the catalogue's pages |

The HTML starter has the HTML archive in its folder `inkframe/`, and so `inkframe/catalogue.json`. The React starter has no copy of its own: it gets the file with the two packages that it names.

In this repo `make generate` writes it to `packages/core/src/generated/catalogue.json`, from the component records and the design tokens.

## Format 1

```ts
interface CatalogueMetadata {
  format: 1;
  /** The version of InkFrame it describes, such as "0.4.0". */
  inkframe: string;
  /** Every component of that version, by name. */
  components: Component[];
  /** Every design token, with its CSS custom property and its value in Light and in Dark. */
  tokens: { name: string; property: string; light: string; dark: string }[];
}
```

A component is its record, as `examples/component-record.ts` describes it in `GeneratedRecord`:

| Field           | What it holds                                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`          | Its name, in kebab-case: `icon-button`                                                                                                                           |
| `use`           | What it is for, in a sentence                                                                                                                                    |
| `deprecations`  | Optional list of typed APIs still supported, each with `api` (old identifier), `replacement` and `since` (first version deprecated), all strings                 |
| `properties`    | Each property: `name` and `type` in React, `default`, `use`, and `html`, how HTML says the same                                                                  |
| `events`        | `when` it happens, and its name in `html` and in `react`                                                                                                         |
| `variables`     | Each CSS custom property that its styles read, with its `use`                                                                                                    |
| `states`        | Each state it can be in: `name`, its `kind`, what it `means`, the `example` that shows it, the `size` of screen it is seen on, and the steps that bring it about |
| `keyboard`      | Each key: `keys`, as Playwright names them, and what it `does`                                                                                                   |
| `pointer`       | Each click, if any, and what it does                                                                                                                             |
| `accessibility` | What someone who uses it must do for it to be accessible                                                                                                         |
| `recommended`   | When to use it                                                                                                                                                   |
| `mistakes`      | What to avoid                                                                                                                                                    |
| `examples`      | Each example: `id`, what it `shows`, whether it `fillsScreen`, its accessibility `tree`, and its source, `html` and `react`, as tested                           |
| `text`          | Each text of the examples in Arabic (`ar`) and Urdu (`ur`), and some in a `long` form                                                                            |

A step that names a part by `role` uses `summary` for the native trigger of a disclosure. Match the visible label on the `summary` element. It has no equivalent ARIA role.

A state's `kind` is one of `default`, `hover`, `active`, `focus`, `disabled`, `loading`, `selected`, `empty`, `error` and `success`: the kind its record gives, or else the one its name says, or its name's last word, where `rest` is `default`, `invalid` is `error` and `no-results` is `empty` (`docs/adr/0012-a-states-kind-is-read-from-its-name.md`). A state of no kind has no `kind`. A state's `example` is `example` when it is left out, and its `size`, `phone` or `desktop`, is `desktop`. An example's `fillsScreen` is `true` when it takes a whole window, as a page's layout does, and is absent otherwise.

The source of an example is the file that the checks of that release ran, word for word. An example's `react` imports from `@ezolu/inkframe-react` and, for icons, `@ezolu/inkframe-react/icons`.

## Reading it

Check `format` first. A tool that knows format 1 can read any file whose `format` is 1. Fields may be added within a format; a change that would make a reader of the format wrong raises the number. Check `inkframe` against the version the app installed: in a package it is always that version, since packaging fails otherwise.

## A site of several releases

The catalogue of a release is a static site with `catalogue.json` and `releases.json` beside its pages. Several are put together as a folder for each release, named by its version, with `releases.json` beside them and in each:

```json
{ "format": 1, "releases": ["0.5.0", "0.4.0"] }
```

The catalogue offers the stable releases of that list, and the first page of the site opens the latest of them. A stable release has three numbers and nothing after them: `0.5.0`, not `0.5.0-rc.1`.

### Browsing the catalogue

Two optional fields help a reader browse. `category` is a component’s group in the index. A positive `featured` number puts a component first in the gallery, in ascending order. Components without a number follow in name order. Older format 1 records can omit both fields.

An optional `showcase` string gives the name of a task that the first example demonstrates in the showcase.
