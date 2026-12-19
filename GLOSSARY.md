# InkFrame glossary

The terms of InkFrame, one per entry, with the words to avoid for each. Added as they are settled. A term here may name a part that is designed and not built yet: `README.md` says what is.

**Design token**
A named design value, such as a colour, a size or a duration. Tokens are written once, and the CSS, Tailwind and TypeScript names are generated from them.
_Avoid_: variable, constant

**Component**
One control or piece of layout that InkFrame offers in both HTML and React, with the same look and behaviour.
_Avoid_: widget, element

**Field**
A control together with its label, its help and its error.
_Avoid_: form group, form item

**Help**
What a person needs to know before they fill in a field. It stands under the control, or under the label of a choice group.
_Avoid_: hint, description

**Choice**
One answer of a choice group: a radio or a checkbox with its own label, and help if it needs any.
_Avoid_: option, item

**Choice group**
Several choices with one label, one help and one error. A person picks one of its radios, or any number of its checkboxes.
_Avoid_: fieldset, option list

**Partly selected**
The state of a checkbox that stands for a list of which some is selected.
_Avoid_: mixed, tri-state

**Component record**
The machine-readable description of one component: its properties, states, keyboard behaviour, guidance and both examples.
_Avoid_: manifest, metadata file

**Kind of state**
One of the states a reader looks for in every component: default, hover, active, focus, disabled, loading, selected, empty, error or success. A record's state has one when its name, or its name's last word, says it, or its `kind` does (`docs/adr/0012-a-states-kind-is-read-from-its-name.md`).
_Avoid_: state type, state category

**Component standard**
What every component must have and pass before it can merge, in `CONTRIBUTING.md`.
_Avoid_: definition of done, checklist

**Directional icon**
An icon that points along a line of text or has a place at one end of it, such as an arrow or a side panel. It is turned round in a right-to-left page, and no other icon is.
_Avoid_: mirrored icon, RTL icon

**Theme**
What an app sets to make InkFrame its own: its name, logo, accent and fonts.
_Avoid_: skin, brand

**Accent**
The one colour an app chooses. Its hover, focus and soft shades are generated from it. Status colours never change with it.
_Avoid_: brand colour, primary colour

**Status colour**
The colour of success, warning, error or information, the same in every app.
_Avoid_: semantic colour

**Appearance**
Light, Dark or System. The person using the app chooses it, and System is the start.
_Avoid_: theme, mode

**Compact, default, comfortable**
The three heights of a control: 32px, 36px and 44px.
_Avoid_: small, medium, large

**Primary, quiet, destructive**
The three variants of a button: the one main action, any action beside it, and one that deletes or cannot be undone.
_Avoid_: secondary, ghost, danger

**Loading**
The state of a button while what it started goes on. It keeps the focus and does nothing, where a disabled one cannot be reached.
_Avoid_: busy, pending

**Button group**
Two or more buttons joined on one line, because they do something to the same thing.
_Avoid_: toolbar, split button

**Ink Frame**
The layout with a dark navigation column beside a rounded sheet, and a top bar and dock on phones. Two words for the layout, one word (InkFrame) for the library.
_Avoid_: shell, app shell

**Dialog**
A surface over the page, which cannot be used until it closes: at the middle, as a drawer or as a bottom sheet.
_Avoid_: modal, popup

**Drawer**
A dialog the whole height of the window, at the start or the end of the line.
_Avoid_: side panel, flyout

**Bottom sheet**
A dialog that rises from the bottom of the window, within a thumb's reach on a phone. It is no sheet of the Ink Frame.
_Avoid_: action sheet

**Popover**
A surface beside the button that opens it, which the page goes on beside. Escape and a click outside close it.
_Avoid_: flyout, popup

**Tooltip**
A few words over a control, shown while the pointer or the keyboard is on it. It adds to the control's name and never holds what a person must know.
_Avoid_: hint, title

**Combobox**
A text field with a list of options under it, which typing filters. What is chosen is the field's value.
_Avoid_: autocomplete, typeahead

**Command palette**
A dialog that searches the product's actions by name and does the one chosen. A button and a keyboard shortcut open it.
_Avoid_: command menu, launcher

**Menu**
A list of actions that opens from a button. Not the navigation of an app.
_Avoid_: dropdown, context menu

**Split button**
A button and, joined to it, the button of a menu of other ways to do the same.
_Avoid_: menu button

**Sheet**
The rounded surface on the ink that holds an app's content, or its form in the authentication layout.
_Avoid_: panel, canvas

**Sidebar**
The column of ink with an app's navigation, beside the sheet of the Ink Frame.
_Avoid_: side menu, drawer, navigation rail

**Top bar**
The bar of ink over the sheet of the Ink Frame on phones. It says which app or page this is.
_Avoid_: app bar, navbar

**Section**
One of the places that an app's navigation leads to. The one that is open is the current section.
_Avoid_: tab, menu item, module

**Dock**
The floating navigation at the bottom of the Ink Frame on phones.
_Avoid_: tab bar, bottom bar

**Simple layout**
The layout of an app with few sections: a top navigation, and centred or full content under it.
_Avoid_: basic layout, page shell

**Top navigation**
The line of sections at the top of a simple layout, on ink. The Ink Frame's own bar on phones is its top bar.
_Avoid_: navbar, menu bar

**Authentication layout**
The page for coming in to an app, to sign in, to get back in or to take the first steps: a top bar, and one form on a sheet at the middle of the ink.
_Avoid_: login page, splash screen

**Private version**
A version packaged to be handed to people who try it, and published nowhere.
_Avoid_: snapshot, beta, pre-release

**Catalogue**
The site that shows every component with its examples, as one release has them. A site of several releases has the catalogue of each.
_Avoid_: storybook, docs site

**Catalogue metadata**
The file `catalogue.json` that both packages, the HTML archive and the catalogue of a release carry: the component records and design tokens of that release, for tools to read offline.
_Avoid_: manifest, schema

**Stable release**
A version with three numbers and nothing after them, such as 0.4.0. The catalogue offers only these, and opens the latest.
_Avoid_: final, GA

**Theme builder**
The catalogue's page where a designer tries a theme on an app's screens and downloads its `theme.json` and `theme.css`.
_Avoid_: theme editor, theme generator

**Starter**
A small app to copy and own, in HTML or in React, which is a part of each release. Later versions of InkFrame never change the copy.
_Avoid_: template, boilerplate
