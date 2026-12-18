# The page itself holds the appearance

A person sees Light or Dark as their system has it, until they choose one. The choice is held in one place, the attribute `data-ink-appearance` on the `html` element, as `light` or `dark`. System is the attribute's absence, and the tokens then follow `prefers-color-scheme` with no script at all.

- **The choice is kept in the browser**, in `localStorage` under `ink-appearance`. Choosing System removes it.
- **A small script in the `<head>` puts it back before the first paint** (`appearance-head.js`). It is a plain script, since a module runs after the page is first shown, and it is a file, so that an app with a strict content security policy need not allow inline scripts. An app that does not load it still follows the system.
- **The switch and React's `useAppearance` only change and watch the attribute**, so there is no second copy of the choice to fall out of step.
- **InkFrame styles nothing but what carries its classes.** The page's own background, text and `color-scheme` are in `base.css`, which an app loads if it wants them. So is what a layout that is a whole page asks of the page it fills: no room at the edges, and ink past its ends. Each layout has that in its own `page.css`, and `base.css` is made with all of them. The one exception is the Ink Frame's `scroll-padding` (`0011-the-page-scrolls-inside-the-ink-frame.md`).
- **Reduced motion is in the tokens.** The timings become `0ms`, so a transition written with them needs no rule of its own.

## Considered options

- **CSS `light-dark()`**: shorter, but it works for colours alone, and only once the page's `color-scheme` is set, which restyles the browser's own parts in an app that did not ask for it.
- **A `dark` class**: what many Tailwind apps do, but it needs a script to follow the system, and the name can clash with an app's own.
- **A cookie that the server reads**: no script in the `<head>`, but every app's server would have to take part, and a page from a cache could not.
