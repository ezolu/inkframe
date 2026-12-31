# Changes

What each version of InkFrame changes for an app, newest first. `make release-private` takes a version's release notes from here.

## 1.2.0

New options for marking what is current, grouping a sidebar and showing a list with its detail. All are opt-in and work the same in HTML and React.

- **Text:** `visuallyHidden` (`data-visually-hidden` in HTML) keeps words for a screen reader without showing them.
- **List and Card:** the current one is marked with a line at the start edge. Put `aria-current` on the link in the row's title, or on the card. Say "Current" in words too.
- **Table:** mark a column with `aria-current` on its heading and `data-marked` on each cell below it.
- **Empty state:** a short form placed directly in the actions reads from the start of the line and is at most 24rem wide.
- **Chip:** a chip that is a link with an `href` has an underline, a focus ring and at least 44px to press. `direction="column"` on `ChipList` (`data-direction="column"`) stacks the links as an index.
- **Sidebar:** `SidebarGroup` puts a heading over a list of sections, inside a `SidebarNav` with `grouped`. `SidebarSwitcher` shows the open workspace and a menu of the others. In HTML use `ink-sidebar-heading` and `ink-sidebar-switcher`, with the menu script.
- **Dock:** `DockMore` opens the switcher and the remaining sections in a bottom sheet. In HTML it is a dialog with the class `ink-dock-more`, with the dialog script. A menu of links under More still works.
- **Split panel:** `listDetail="list"` or `listDetail="detail"` (`data-list-detail`) shows one pane at a time when the panel is narrower than 816px. The link back, marked `data-back` directly inside the detail pane, goes away when both panes show. No script is needed.
- **Field:** its page now says how to disable a whole form at once, with a `fieldset` that has the class `ink-field`. This already worked.

Update both npm packages together to 1.2.0 or replace the HTML archive as a unit. Existing apps need no code or theme changes. Four things may look different after the update:

- A button in a table keeps its label on one line. A wide table scrolls within its container.
- A card, a list row's title link or a table column heading that already has `aria-current` is now marked.
- A chip that is already a link takes the new link style and is taller.
- A form already placed directly in an empty state's actions takes the new width and alignment.

The catalogue metadata stays at format 1.

## 1.1.2

Light stays light in a browser that forces dark mode.

- When someone chooses Light, `base.css` now gives the page `color-scheme: only light`, and a menu in the sidebar or the top bar stays light with it. Dark and the system's choice are unchanged.

Update both npm packages together or replace the HTML archive as a unit. Existing apps need no code or theme changes.

## 1.1.1

The catalogue now includes 69 components. Five new components share styles and examples across HTML and React.

- Use Disclosure for optional details and PageNavigation for links between related pages.
- Show a guide or a compact progress track with Steps.
- Inspect a single series with BarChart, including zero readings and an optional data table.
- Present incoming and outgoing messages, replies, attachments and delivery states with MessageBubble.

Update both npm packages together to 1.1.1 or replace the HTML archive as a unit. Existing apps need no code or theme changes. The catalogue metadata stays at format 1.

## 1.1.0

The catalogue opens with an illustrated gallery of all 64 components. Filter by category, switch between grid and list views, or press Control+K or Command+K to find a component, example, guide or token.

- Try four accent colours and switch between light and dark. Switch between HTML and React in the live playground to see each example with its source. Copy always gives you the tested example, even after you edit the preview.
- Explore the showcase, installation guides and starter downloads. Each component also has a Markdown reference. The catalogue archive includes `llms.txt` and `llms-full.txt`.
- Share a link to a component with its preview settings. Existing query links still work.

Apps on 1.0.0 need no code or theme changes. To upgrade, update both npm packages together to 1.1.0 or replace the HTML archive as a unit. Tools reading `catalogue.json` can use the optional `category`, `featured` and `showcase` fields. The metadata format stays at 1.

## 1.0.0

The first stable version brings together 64 components for HTML and React, local fonts and icons, light and dark themes, right-to-left layouts, a versioned catalogue and two working starters. The [0.3 through 0.5 changelog entries](https://github.com/ezolu/inkframe/blob/v1.0.0/CHANGELOG.md) describe the development milestones included here.

If you tried 0.2.0, keep your screens and translations. Replace the HTML assets together and rebuild your theme, or pin both React packages to 1.0.0 and refresh the lockfile. Give React `Tabs` a `value` or `defaultValue`. Check validation in hidden tab panels and which files your forms submit. See the [migration guide](https://github.com/ezolu/inkframe/blob/v1.0.0/docs/migrations/1.0.0.md).

## 0.5.0

Development milestone included in 1.0.0.

What is new:

- Two starters, to copy and make your own: `inkframe-starter-html-<version>.tar.gz` and `inkframe-starter-react-<version>.tar.gz`. Each is a small working app with signing in, a way back in, a first question, a first screen with nothing in it yet, a table of members that can be searched and filtered, a dialog to invite one, and settings. It wears the Ink Frame, so it has a sidebar at a desk and a dock on a phone, and works in Light and Dark, and in English, Arabic and Urdu. Its name, logo, accent and fonts come from one `theme.json`. Everything in it is made up, and nothing is sent.
- The HTML starter runs from any file server as it is unpacked, without a build or Node.js: InkFrame is in its folder `inkframe/`. To update InkFrame later, replace that folder alone. The React starter names the exact version of both packages, and an update changes those two numbers alone. The screens, words, data and theme are yours, and no update changes them.
- A menu or a popover takes the pointer only once it is beside its button. For a moment as it opened it was at the corner of the page, and a button near there could lose its hover, or a quick second press, to the menu's first item.
- A toast in React can follow a change of language while it shows: its `title` and `text` may be a component that translates them, and the `Toaster` takes the `dismissLabel` of every toast. One given to a toast itself is still used.
- On a phone, a quick tap on the page around a filter pill's sheet closes it, also in the moment before the sheet is drawn.

## 0.4.0

Development milestone included in 1.0.0.

What is new:

- A catalogue of every component, to run on your own computer with `make catalogue`. Each component has a page made from its record: its examples in HTML and in React, in a preview to edit, with the text to copy, exactly as the checks run it; its properties, events, CSS variables, states and keyboard; and how to use it well. The design tokens have pages with their values in Light and in Dark. It says that it is a private preview, and nothing publishes it.
- The catalogue's previews can be looked at on a screen 320px, 390px, 768px or 1280px wide, in English, Arabic or Urdu, left to right or right to left, in Light or Dark, with usual or long text, and in HTML or React. A preview is a window of that width, so it has the layout of a phone or a desk as wide. The settings change the previews alone, and are kept in the page's address, so that a link shows the same.
- A component's page shows each of its states in a preview, brought about by the record's steps, under the kinds of state that it has: default, hover, active, focus, disabled, loading, selected, empty, error and success. A state in a record may say its `kind` when its name does not.
- Every part of a version carries `catalogue.json`, which describes each of its components (properties, events, states, keyboard, guidance and the tested examples) and each design token, with the kind of each state written in, in a format that `docs/catalogue-metadata.md` describes: `@ezolu/inkframe/catalogue.json`, `@ezolu/inkframe-react/catalogue.json` and `inkframe/catalogue.json` of the archive for apps without Node.js. A tool or a coding agent can read the version that an app installed, offline.
- A version has a fourth part, `inkframe-catalogue-<version>.tar.gz`: the catalogue of that version. A site of several has a menu to choose the release that an app uses, opens the latest stable one, and says when a component is not in the release chosen. Packaging a version fails if its catalogue, its metadata and its packages differ in version.
- The example apps are a whole made-up product: signing in, getting a way back in, a first question, a first screen with nothing in it yet, a table of members that can be searched, filtered to none and cleared, a dialog to invite a member, a plan and billing page and settings that save. A navigation at the top leads to each page after signing in. All of it is made up: no card is asked for, and nothing is charged or sent.
- One journey goes through all of it, from signing in to changing a setting, in HTML and in React, in Chromium, Firefox and WebKit, in Light and Dark, in English, Arabic and Urdu, on a phone and at a desk. Both versions must tell a person the same at each step. These journeys are what every version of the library has to pass.
- Budgets for what a page of the example apps brings of CSS, JavaScript and fonts, measured with Brotli and checked by the journeys (`tests/budgets.ts`).
- A theme builder in the catalogue (`?theme`). Try an app's name, logos, accent and fonts on screens of a made-up app, in Light and Dark side by side. A pair of colours without enough contrast is named, with its ratio and the ratio it needs, and the nearest clear accent is offered. Download `theme.json` and `theme.css`, the same files `inkframe-theme` reads and makes, or load a `theme.json` to change it. A logo is read into the page: nothing chosen there leaves the browser.
- The app's name in a top navigation with nothing at its end is now hit within 44px on a phone, above the sections as well.
- Records of the controls that had none have states for the focus, and for the pointer over their button: combobox, command palette, date picker, dialog, field, choice group, filter pill, menu, popover, split button, tooltip and the sign-in layout. A record of a control that answers more keys than Tab, or a click, needs a state of the focus kind, or `make check` says so. The filter pill's `active` state, which filters, is of the selected kind. Their new screenshots await design approval.
- The command palette's shortcut, beside the name of the button that opens it, is clear in Dark under the pointer too: it takes the button's colour there.

## 0.3.0

Development milestone included in 1.0.0.

What is new, in HTML and in React alike:

- Dialogs, drawers and bottom sheets. The focus moves in, stays there and goes back to what opened it. The page behind cannot be used or scrolled, and a dialog can ask for a choice that Escape cannot skip. In HTML the dialog's script alone opens them.
- Popovers, tooltips, dropdown menus and split buttons. Each stays beside its control and inside the window, in either reading direction. A menu answers the arrows, Home, End, typing and Escape, and gives the focus back to its button, which says whether it is open. A tooltip shows on hover and keyboard focus, stays while the pointer is on it, and Escape hides it. In HTML each loads only its own small script.
- Records to read: table (with compact rows and rows selected by their checkbox), list, avatar (with initials when there is no picture), badge in the shared status meanings, chip and stat card.
- Alerts, banners and toasts, in the colours of success, information, warnings and errors that every app shares, whatever its accent. A toast is said by a screen reader without taking the focus, waits while it is pointed at or has the focus, and stays until it is dismissed when it offers an action or says that something failed.
- Code blocks, keyboard shortcuts and copy buttons. A code block runs from left to right in every language, and a long line scrolls inside it, by keyboard too, without widening the page. A copy button copies the exact value and says whether it did; the text can still be selected where a browser cannot copy. A shortcut names Command and Option on Apple's computers and Control and Alt elsewhere, and a screen reader hears each key by its name.
- A React `Form` sent with a field that is not valid in a tab panel that is not shown now shows that panel and goes to the field, as HTML does. Give each such `TabPanel` `keepMounted`, so that its fields are in the form.
- A date picker. A date is typed in the page's language or chosen from a calendar that has its month and day names, digits and first day of the week, and answers the arrows, Page Up and Page Down (with Shift, by a year), Home, End and Escape. The earliest, the latest and days that are not offered are refused in words of the app's own. It always sends the date as 2031-04-14, which no time zone moves. Without a script, the HTML is the browser's own date input.
- A combobox and a command palette. Typing filters the options, without needing accents or Arabic vowel marks, and while an input method composes nothing is chosen. The arrows move, Enter chooses and Escape closes, and a screen reader hears how many options are left and the one the arrows are at. Loading, no results and an error each say so. Without a script, the HTML combobox is the browser's own input with suggestions, and a form sends it as any field. The command palette opens from its button and from a shortcut, Ctrl+K or ⌘K unless the app changes or turns it off, and gives the focus back when it closes. The product supplies the options and the commands.
- `announce` of `@ezolu/inkframe/announce` takes an urgency: `"assertive"` breaks in, for what has gone wrong.
- File upload: a chooser that is an ordinary form field without a script, and with one lists each file as waiting, uploading, uploaded, rejected (saying what is allowed) or failed, with Remove and Retry, each named after its file (Remove report.pdf). The app supplies the upload, through the `ink-upload` event in HTML and `upload` in React. Each change is read out once, not each percentage, and a rejected or failed file breaks in.
- Progress, with or without a known total, and meters for an amount within a range.
- Search and filtering: a search box, filter pills and a segmented control, which are fields of an ordinary form without a script. A filter pill shows what it filters by and its choice, and opens its choices beside it, or below 768px as a sheet from the bottom, over the page, which holds the focus until it closes. Its panel is a `<dialog>` with `popover`. Skeletons and spinners for what is loading, which stay still for who asks for less motion, and empty and error states that say what to do next. The example apps have a page of members that loads, can fail and be tried again, and can be searched, filtered to none and cleared, which says how many there are without moving the focus.
- The dock's More: a button at its end that opens a menu of links to the sections that do not fit.
- Motion tokens for what loops: `--ink-motion-spin`, `--ink-motion-sweep` and `--ink-motion-pulse`, which are `0ms` under reduced motion like the others.

What an app has to know:

- A React `Form` shows the tab of a field that the browser's own rules or the app's `error` find wrong. A Field's `validate` runs too late for that: in a tab panel, use a rule of the browser's, or `setCustomValidity`.
- A file upload's form sends only the files that wait for it. A file the app takes on, to upload itself, is not sent with the form as well, nor is one that was rejected.
- React `Tabs` without `value` or `defaultValue` now throws, naming them. It showed the first tab before, as long as nothing brought another forward; a `Form` now does.

## 0.2.0

The first version, and a private one: nothing is published.

What is new, in HTML and in React alike:

- Design tokens, and a theme made from one configuration: an app's name, logo, accent and fonts.
- Light, Dark and System appearance, with a switch that remembers what a person chose.
- Type in English, Arabic and Urdu, with fonts that the app serves itself, and Lucide's icons.
- Headings, text, links and code in a sentence.
- Buttons, icon buttons and button groups.
- Form fields: input, textarea and select, with their labels, hints and errors.
- Choices: checkbox, radio, switch and choice group.
- What arranges a page: container, stack, grid, card, divider and split panel.
- The Ink Frame: app frame, sidebar, top bar and dock.
- A simple layout with its top navigation, and the authentication layout.
- Tabs, breadcrumbs, pagination and an app's name.

What an app has to know:

- React `Tabs` needs `value` or `defaultValue`, since a server cannot find the first tab.
- HTML tabs show the panel of a field that is not valid on any `invalid` event, `checkValidity()` included.
