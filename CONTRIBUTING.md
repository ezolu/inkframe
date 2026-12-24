# Contributing to InkFrame

Thank you for helping. InkFrame is open source under the MIT licence (`LICENSE.md`), and so is every contribution to it.

## What we take

- Bug fixes, accessibility fixes, tests and documentation.
- New components and changes to the design, once they are agreed. Open an issue first. Say what people need to do, where you have needed it, and why the parts that are here do not serve. A maintainer approves every new component and every change people would notice in how one looks or behaves.

A control that only one app could need belongs in that app. Charts, rich-text editors and drag and drop wait until there is a real need to design for.

### Propose a component

A task shared across apps, such as choosing a date by keyboard, can belong here. An app decides which dates a person may book, who may book them and what the form says.

Use the [proposal form](.github/ISSUE_TEMPLATE/component.yml) in GitHub Issues. Show a task you have actually needed on a screen with a small example, sketch or steps, using made-up data. Show which parts you tried together and where they fell short. Say what other apps could share in HTML and React, what stays in the app, and how the states, keyboard, touch and reading direction would work.

Get the design maintainer's approval before adding a component or changing a shared design rule, appearance or interaction. Explain any such change in the proposal. A routine fix that restores the agreed behaviour, tests and documentation go through normal review.

## How to send a change

1. Fork `ezolu/inkframe` and make a branch. `README.md` says how to set it up.
2. Keep each pull request to one change, with tests. Test what a person or a developer can observe, not class names or internal markup.
3. Run `make check`, and the fuller checks that `AGENTS.md` names for what you changed.
4. Sign off every commit with the [Developer Certificate of Origin](https://developercertificate.org), by committing with `git commit -s`. The sign-off says you wrote the change, or otherwise have the right to submit it under this licence.
5. Open a pull request. Say what it changes and which checks you ran. Before merging, wait for `check` to pass on the latest commit, however long it takes.

Code, fonts or icons made by someone else keep their own licence and notice. Name them in the pull request.

## The component standard

A component can merge when all of this is true. Copy the button's folders to start.

**It is described.** `examples/components/<name>/record.ts` holds its properties, events, states, keyboard behaviour, accessibility guidance, recommended uses and common mistakes. `examples/component-record.ts` says what each field is for. The record has an HTML and a React example, `example.html` and `example.tsx`, and one more pair for each state that needs other markup, such as `disabled.html` and `disabled.tsx`. A component that answers more keys than Tab, or a click, has a state of the focus kind among them, and one for the pointer over it where its own styles change there. Each text of the examples is there in Arabic and Urdu, and at least one has a long form.

**It passes every check in HTML and React.** On a pull request, Chromium checks each changed component and runs the language journey. Changes to shared code alone run the journey. For documentation alone, only the secret scan runs. When `main` has changed, the nightly checks every component in Chromium, Firefox and WebKit, runs every journey and compares screenshots. A release does the same.

Nothing has to be added for the checks to find it. Forced colours are tried in Chromium and Firefox alone, since Safari has none. Whether it is clear and shows its focus is also tried in the accents of two apps:

| It must                               | Which means                                                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Say the same to a screen reader       | Both versions have the roles, names and states that the record gives                                        |
| Answer the keyboard and the pointer   | Every key and click of the record does what the record says                                                 |
| Meet WCAG 2.2 AA                      | axe finds nothing, in each state, in light and dark                                                         |
| Be clear in every state               | On the screen, text has 4.5:1 (large text 3:1), icons and the outline of a field 3:1. Disabled controls too |
| Keep a saved Light or Dark            | Once a person has chosen one, the system's setting changes nothing                                          |
| Show where the focus is               | Tab changes as much around a control as a 1px line would, by 3:1                                            |
| Keep its states in forced colours     | What is current, selected, invalid, disabled or has focus still shows when a person chooses every colour    |
| Be hit within 44px                    | Whatever its height. A link in a sentence is let off                                                        |
| Fit a narrow screen in every language | Nothing is wider than 320px or leaves its control, in English, Arabic and Urdu, with long text too          |
| Look the same in HTML and React       | Pixel for pixel, in each browser                                                                            |

**Its design is approved.** `make screenshots-update SPEC=<name>` takes its screenshots, at phone and desktop size, in light and dark, in the three languages. They start as `awaiting design approval` in `tests/screenshots/<name>/approval.json`. Only a maintainer who has looked at a picture changes that to `approved`. If the picture changes later, it awaits approval again. Never call a design approved before that.

**A person has tried it** with a keyboard alone. The checks cannot tell whether a name makes sense, or whether an order is the one a reader expects.

What a record cannot say, such as exact colours from the design or the arrow keys in a right-to-left page, is checked in `tests/components/<name>.spec.ts`. While you work, `make e2e-spec SPEC=<name> ENGINE=chromium` is the quickest answer.

## Dependencies

Every dependency comes from the public npm registry or from this repo, so that anyone can install a clean clone. `make check-fast` fails on a local folder, a git address or another registry in a `package.json`, in pnpm's settings or in the lockfile, and on a path from someone's computer in any file.

`make test-packed` installs the packed packages into a clean React app with the versions of `tests/clean-app.lock.yaml`, so that it tries the same packages each time. It fails when the app would need others, which happens after a dependency or the version changes. `make clean-app-lock` then writes the file again. Look at what changed in it, and commit it with the change.

Code, fonts and icons from others that a package ships keep their licence with them: put the maker's licence file in the same folder of `dist/`, such as `dist/fonts/<family>/LICENSE`. `make check` fails on a font, an SVG or a script with icons in it without one, and on a stylesheet with an icon in it that does not name the licence's file in a comment.

## Compatibility after the first stable release

Both packages, the assets and the catalogue move together ([ADR 0002](docs/adr/0002-one-repo-one-version-and-mit.md)).

- A patch fixes a problem compatibly, including an accessibility bug.
- A minor release adds a component, variant or optional feature.
- A major release is required for incompatible changes, including removed APIs, incompatible tokens and breaking layout changes. Include a [migration guide](docs/migrations/template.md) and link it in the changelog. See the [worked example](docs/migrations/sample.md).

Keep an old API working alongside its replacement, marked deprecated for at least one minor release before removal in a major release. For a typed component API put `/** @deprecated Use Button. */` immediately above the old export or property, replacing Button with the replacement name. Add the matching [deprecation](docs/catalogue-metadata.md) to the component record. Packaging checks the emitted declaration and adds the notice to the release notes. The catalogue shows it on the component page. Remove the notice with the API and document the removal in the changelog.

## Cutting a version

Whoever merges the last change of a version cuts it. From an up-to-date `main`, on a branch:

1. Set the version everywhere at once: `pnpm version 0.1.0 --recursive`. It makes no commit and no tag.
2. Run `make clean-app-lock`, since the clean app's lockfile names the version.
3. Add the version to the top of `CHANGELOG.md`, under `## 0.1.0`: what is new, what changed for an app that has an earlier version, and what it has to do about it.
4. Run `make check`, commit all of it and merge it.
5. On `main`, run `make release-private`. It needs Docker.

The command makes the packages, the archive for apps without Node.js, the catalogue, the starters and the release notes. It fails if their versions differ, if the catalogue's metadata in them differs, or if any of them holds a path from your computer, a credential or a dependency that others cannot install. It also fails if the HTML starter holds another InkFrame than that archive, if the React starter's `package.json` does not name both packages at that version, or if any other file of a starter names the version, since those belong to whoever copies it. It then installs them in clean HTML and React apps, unpacks the starters, builds the React one and runs every browser check on those. What passed is in `dist/releases/<version>/`, which git ignores.

The command cannot know the private terms of the organisation you work for, such as the names of its customers or of work it has not announced. Before anyone gets the version, unpack its archives somewhere outside the repo and search everything in them for those terms, with a list that you keep outside the repo too. If one is found, take it out of the source and make the version again.

Then hand the folder to the people who will try it. `README.md` tells them how.

It publishes nothing: no npm, no tag, no GitHub release. A version that someone has is never made again with other contents. Raise the number instead.

## Security issues

Never report a security issue in a public issue or pull request. See `SECURITY.md`.

## Names and logos

The licence does not cover our names and logos. See `TRADEMARKS.md`.
