# From 1.1.0 to 2.0.0 (exercise only)

## Who needs to change

In this exercise React exports two names for one button. The sample 1.1.0 deprecated `Action` in favour of `Button`. The sample 2.0.0 removes the alias. Search with `git grep -w Action` and check imports and re-exports from `@ezolu/inkframe-react`. No real release has this alias.

## Make the change

While still on the sample 1.1.0 you can keep your app's name for the control. Change

```ts
export { Action } from "@ezolu/inkframe-react";
```

to

```ts
export { Button as Action } from "@ezolu/inkframe-react";
```

Then move both package pins to 2.0.0 and install again. HTML needs only the new asset folder. Follow the [upgrade guide](../upgrading.md).

## Check and roll back

Run the app's type check and build. The re-export should resolve and the button should still submit by keyboard. Restore both old pins and the lockfile together and reinstall if needed. The new spelling works on both releases.

In a clone of InkFrame, `make test-packed` tries the upgrade in the opposite order to show the failure first. It checks that TypeScript reports the missing export, applies the edit above and checks that the app builds. It also compares the edited screens and translations of both starters byte for byte and checks the versions an installed add-on sees.
