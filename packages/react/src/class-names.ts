/** A component's own class, then the app's. The app's wins by its layer, not by its place. */
export function classNames(...names: (string | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}
