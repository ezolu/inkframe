# Tests of the whole library

Checks that use InkFrame from the outside, as an app would:

- `clean-apps.ts`: packages a version, or takes the one it is given, installs it into copies of the example apps outside this repo, makes their theme and builds those (`make test-packed`). It takes the starters from the version itself, as someone who copies one has it, and runs nothing of the HTML one. The browser checks run on the result, never on the source.
- `add-on-styles.ts`: part of `make test-packed`. It puts two add-ons in the React starter, a folder beside it and a package, and fails if their styles are not in the build once `src/app.css` names them.
- `records.spec.ts`: puts every component that has a record through every check of `checks/`, in HTML and in React. A new component is found by its record, with nothing to add here.
- `themes.spec.ts`: puts the same components in the accents of two apps, through the checks that read colours off the screen. In Chromium alone, since the colours are the same in every browser.
- `broken.spec.ts`: the button broken on purpose, in a way for each check, which must notice. A new check needs one.
- `components/<name>.spec.ts`: what a record cannot say about one component. Most need none.
- `journeys/<name>.spec.ts`: what a person can do in an app. `product.spec.ts` goes through the whole example product, and then the starters, from signing in to changing a setting, in both versions, both appearances, the three languages and on each side of 768px, and both versions must tell a person the same. `budgets.spec.ts` weighs what each page brings.
- `budgets.ts`: how much CSS, JavaScript and font a page of the example apps and the starters may bring, in bytes with Brotli, on a first visit in its heaviest language. The numbers were measured, and are written beside them. When a change has to make a page heavier, `make e2e-spec SPEC=budgets` prints what it weighs: raise the budget in the same change, and say why in the pull request.
- `browsers.ts` and `Dockerfile`: run those in Chromium, Firefox and WebKit, the same on every computer (`make e2e`, `make e2e-spec SPEC=button`).
- `support/`: what the checks share. Import `test` from `support/example.ts`: it also fails on a page's errors and on any request to a third party. It names the `apps` that a journey runs on, the `pagesOf` each, and the `pairs` that must tell a person the same.
- `screenshots.spec.ts` and `screenshots/`: what each component looks like, one folder per component, taken in Chromium in this repo's Docker image alone. `approval.json` beside the pictures says which ones await design approval (`approvals.ts`). `make check` fails when a picture is missing or is not the one its mark is about.

`make e2e-spec SPEC=button` runs the checks of that record and the component's own spec. Open an example with `openExample` of `support/example.ts`, which takes the size, the appearance, the language and long text. Its `appearance` is the system's setting, which most checks use, and `chosen` is a Light or Dark that the person saved.

Each run has its own container, with no network and none of the computer's ports, named after the clone's folder and what it runs. Several runs fit side by side: make the apps once, then give each run `BUILT=1`, as in `make e2e BUILT=1 ENGINE=firefox`. What failed is run once more, to leave a trace in `test-results/<container>/`. The run has failed all the same, also when the second time passes: that is a bug to find, in the component or in the check.

These runs take all the processor they get, so more of them at once is not faster than one with more `WORKERS`. The default of 2 leaves room for other work. On a computer with nothing else to do, give one run as many as it has threads, as in `make e2e WORKERS=8`.

A test of one package sits beside that package's code, named `*.test.ts` or `*.test.tsx`.
