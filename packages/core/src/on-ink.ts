// What is different on the ink of the navigation, which is ink in Light too.
import type { Declaration } from "./generated/appearance-css.ts";

/** The components whose own surface is ink. Their logo is the one for dark surfaces. */
export const inkSurfaces = [".ink-sidebar", ".ink-top-bar", ".ink-top-navigation"];

/** So that what is on them has its focus and its quiet buttons in the colours of the ink. */
export const onInk: Declaration[] = [
  ["--ink-color-ring", "var(--ink-color-sidebar-ring)"],
  ["--ink-color-secondary", "var(--ink-color-sidebar)"],
  ["--ink-color-secondary-hover", "var(--ink-color-sidebar-accent)"],
  ["--ink-color-secondary-active", "var(--ink-color-sidebar-accent)"],
  ["--ink-color-secondary-foreground", "var(--ink-color-sidebar-accent-foreground)"],
];
