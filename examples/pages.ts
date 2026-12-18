// The pages of the example app, each in its HTML and its React version: those for
// someone signing in, and then those of who is in, in the order of the navigation.

/** The pages before someone is in. */
export const entryPages = ["sign-in", "recover", "welcome"] as const;

/** The pages of who is in, with their names in the navigation. */
export const signedInPages = [
  ["beds", "Beds"],
  ["members", "Members"],
  ["plan", "Plan and billing"],
  ["index", "Settings"],
] as const;

/** Every page of the app, by the name of its file without .html. */
export const appPages: readonly string[] = [...entryPages, ...signedInPages.map(([page]) => page)];
