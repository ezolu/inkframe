# Review InkFrame by hand

Copy the [results sheet](manual-review-results.md) for the build under review. Record `git rev-parse HEAD` and the version in `package.json`. Follow the [setup instructions](../README.md), then run `make examples`. It builds the packed apps and serves them with the catalogue at http://127.0.0.1:4173/.

Start at [/html/sign-in.html](http://127.0.0.1:4173/html/sign-in.html) and repeat at [/react/sign-in.html](http://127.0.0.1:4173/react/sign-in.html). Use a fresh browser profile for each run. The server listens on the computer alone. For example, with a trusted Android phone connected by USB and debugging enabled, run `adb reverse tcp:4173 tcp:4173`, open the same addresses on the phone and run `adb reverse --remove tcp:4173` afterwards.

## Follow the garden journeys

Run steps 1–6 in both apps with a desktop screen reader, then on a real phone with its screen reader. On desktop use heading, landmark, table and form navigation. On the phone swipe in both directions, explore by touch and activate controls. Listen for names, roles, values, help, errors and changes of state. Note anything you needed sight to discover. Check the page title, main heading and current navigation link at each destination.

1. **Recover access.** Choose Forgotten your password? Submit an empty address. The error should explain what to enter and focus should return to the field. Enter `ines@example.com` and submit. Focus moves to Check your email. Confirm the address, choose Ask again and find it still filled in and focused. Go back to signing in.
2. **Sign in and choose reminders.** Submit `ines@` and `daffodil`. Correct the focused email field to `ines@example.com`. Submit again, listen for progress and the failed sign-in, then fix the focused password field with `marigold-seed`. Select Keep me signed in and sign in. Add Sowing to Watering and continue. Find Beds and No beds yet.
3. **Find a member.** Open Members and read the headers and five rows. Search for `a` and wait for four members. Choose Owing under Status for two. Dismiss the filter and replace the search with `Chen`. Expect No members match and no table. Clear filters. Focus returns to search, all five members return and the empty message disappears. Listen for one count after typing pauses.
4. **Retry a failed search.** In the same app open `members.html?offline&q=Chen`. Listen for loading followed by the failure. Choose Try again. Focus returns to search and one member appears. Clear the filters.
5. **Invite someone.** Open Invite a member. Check the dialog name and initial focus on Close. Move through it in both directions without reaching the page behind it. Try Close and Cancel separately, reopening each time. Submit an empty address, then an incomplete one. Check the error and focus on the address each time. Send to `rosa@example.com` and listen for confirmation with the address. Every exit should return focus to Invite a member.
6. **Read invoices and save settings.** Open Plan and billing. Find the example notice, navigate the Invoices region and match each of three rows with its headers. Open Settings, switch Weekly summary on and Save changes. Expect one Settings saved message, focus on Save changes and the switch still on.

## Change one condition at a time

Repeat in HTML and React. Record the actual settings and any steps skipped.

- **Keyboard alone.** Turn off the reader and repeat 1–6 without a pointer. Use Tab and Shift+Tab, arrows, Space and Enter. Check visible, unobscured focus, logical order and Escape from the filter and invitation. Check that Cancel works even with an invalid address.
- **Zoom and text.** At 200% browser zoom check navigation, errors, tables and dialog actions. Reset zoom, increase text size separately and repeat. Look for clipped labels, overlapping content and controls pushed out of reach.
- **Reduced motion.** Enable the system preference and reload. Retry the failed search, open the dialog and watch a file upload in the catalogue. Check that movement stops and progress remains understandable.
- **High contrast.** Enable a system contrast theme or forced colours. Find input boundaries, focus, selection, errors and disabled controls without relying on colour alone.
- **Rendered contrast.** In the default colours, measure the primary button label on hover in Light and the resting input outline in both appearances against their actual backgrounds. Check for at least 4.5:1 for normal text and 3:1 for necessary control boundaries and state cues.
- **Language.** Have a reader of Arabic or Urdu switch to their language and follow 1–6. Check natural wording, counts, the reading order of names, addresses, dates and amounts, and the direction of navigation arrows. Check that text and icons agree, that non-directional symbols retain their meaning and that language and appearance persist. Record which language each person read.

## Try the catalogue

In the [catalogue](http://127.0.0.1:4173/catalogue/), use each component's keyboard instructions with its live HTML and React examples. Record any differences between the instructions, what happens and what the reader announces.

- Filter Herb, choose Rosemary and try a search with no results. Open Commands, search for harvest, dismiss and reopen to run a command. Listen for the active option, selection and focus on exit.
- Enter an invalid Delivery date, then choose one with the calendar. Check the month, selected day and spoken date in each language reviewed.
- For Receipts, choose a small sample PNG named `unstable.png`. Follow progress, failure and retry to completion. Try a PNG over 2 MB and check the rejection. Copy code and check the confirmation.
- In the [theme builder](http://127.0.0.1:4173/catalogue/?theme), use the keyboard and reader for logo files, accent fields and colour pickers. Try `#facc15`, check the problem alert and disabled download, then Use the nearest clear accent. Download both files and load the saved `theme.json` again. Compare yellow and sky blue before and after correction for unwanted hue changes. Inspect both logos in Light and Dark.

## Review the design

For the first stable review, compare with 0.2.0 (`f5c2064`). From the repo root, list changed records and pictures, then every picture still awaiting a decision. For later reviews substitute the previous reviewed commit.

```sh
git diff --name-status f5c2064 HEAD -- 'examples/components/*/record.ts'
git diff --name-status f5c2064 HEAD -- 'tests/screenshots/*.png'
git grep -B1 'awaiting design approval' -- 'tests/screenshots/*/approval.json'
```

Review the whole catalogue, including every new component and each changed picture. Check the tooltip shown, menu open and combobox states against the stored images. Catalogue state previews simulate input, so also try the controls yourself. In both appearances inspect `state-open-*.png` for menu, popover and split-button before moving the pointer over any item. Check the Screen control at 390 px and try long text.

Inspect the live garden screens from steps 1–6, including errors and the open dialog. Repeat in `/starter-html/sign-in.html` and `/starter-react/sign-in.html` for the Ink Frame, skipping Plan and billing. Compare at 320, 390 and 1280 CSS pixels, in Light and Dark, in English, Arabic and Urdu. Review the English theme builder and its separate sample screens live too. Component pictures alone omit these views.

Record decisions separately from accessibility results. Only a maintainer who inspected a picture may mark it approved under the [component standard](../CONTRIBUTING.md). Keep every WCAG 2.2 A or AA failure open until fixed and retested in the affected setup. Record the new build and outcome alongside the original observation.
