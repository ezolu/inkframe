# Tests of the whole library

Checks that use InkFrame from the outside, as an app would:

- `journeys/`: what a person can do, in a real browser, one file per journey.
- `screenshots/`: what each component looks like, one folder per component. A new screenshot is awaiting design approval until a maintainer says otherwise.

Neither folder exists yet. The scripts in `package.json` say so when they are run, and the first check of each kind replaces its script. A test of one package sits beside that package's code, named `*.test.ts` or `*.test.tsx`.
