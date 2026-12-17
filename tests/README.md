# Tests of the whole library

Checks that use InkFrame from the outside, as an app would:

- `clean-apps.ts`: packages a version, or takes the one it is given, installs it into copies of the example apps outside this repo and builds those (`make test-packed`). The browser checks run on the result, never on the source.
- `components/<name>.spec.ts`: what a person notices about one component, checked on its HTML and its React example alike.
- `journeys/<name>.spec.ts`: what a person can do in an app.
- `browsers.ts` and `Dockerfile`: run those in Chromium, Firefox and WebKit, the same on every computer (`make e2e`, `make e2e-spec SPEC=button`).
- `support/`: what the checks share. Import `test` from `support/example.ts`: it also fails on a page's errors and on any request to a third party.
- `screenshots/`: what each component looks like, one folder per component. A new screenshot is awaiting design approval until a maintainer says otherwise.

There are no screenshots yet, and their commands say so.

Each run has its own container, with no network and none of the computer's ports, named after the clone's folder and what it runs. Several runs fit side by side: make the apps once, then give each run `BUILT=1`, as in `make e2e BUILT=1 ENGINE=firefox`. Traces of what failed are in `test-results/<container>/`.

A test of one package sits beside that package's code, named `*.test.ts` or `*.test.tsx`.
