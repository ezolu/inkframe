# Catalogue

The site that shows every component with its examples, and the design tokens. It is a private preview: `make catalogue` builds it and serves it at http://127.0.0.1:4174/, on this computer alone, and nothing deploys it.

It is a static site, made with Vite and React from InkFrame itself. Every page is `index.html` with a query: `?component=button`, `?tokens=color`.

- **A component's page** is made from its record in `examples/components/<name>/record.ts`, through `examples/generated/records.json`, which `make generate` writes. A new component needs nothing here.
- **Each example** is shown in a frame of its own, `preview.html?name=button&example=example&version=html`, with InkFrame's styles and, for HTML, every component's script, as the example apps have them. The reader can edit it, and the frame shows what it then says. An edited React example is compiled in the browser, and may import from `react`, `@ezolu/inkframe-react` and `@ezolu/inkframe-react/icons`, as the examples do.
- **The copy buttons** copy the example's file as it is, which is what the browser checks run and the clean apps are built from.
- **The token pages** show the design tokens.
- **Every page is drawn from `catalogue.json`**, the metadata of the release, which the build puts beside the pages (`docs/catalogue-metadata.md`). Beside it, `releases.json` lists the releases a reader can choose. A catalogue on its own lists its own release alone, and offers no choice.
- **A site of several releases** has the catalogue of each in a folder named by its version, and `scripts/releases-site.ts` puts it together. The menu Release opens the same page in another stable release, and a component that a release has not got says so, with the releases that have it. `make examples` serves two sample releases at http://127.0.0.1:4173/releases/, and `make e2e-spec SPEC=releases` checks them.

While you work on it, `pnpm --dir apps/docs run dev` serves it with changes shown at once. `make test-pkg PKG=docs` runs its unit tests, and `make e2e-spec SPEC=catalogue` its browser checks.
