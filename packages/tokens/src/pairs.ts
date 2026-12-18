// Which colours meet on a screen, and the contrast WCAG 2.2 AA asks of them.
// A component that puts two others together adds that pair here.
const text = 4.5;
const cue = 3;
const surfaces = ["background", "card", "popover", "muted", "accent"];
const statuses = ["success", "warning", "error", "information"];

export const pairs: [front: string, backs: string[], target: number][] = [
  ["foreground", [...surfaces, "secondary", "primary-soft"], text],
  ["foreground", statuses.map((status) => `${status}-soft`), text],
  ["muted-foreground", [...surfaces, "secondary"], text],
  ["card-foreground", ["card"], text],
  ["popover-foreground", ["popover"], text],
  ["accent-foreground", ["accent"], text],
  ["link", [...surfaces, "primary-soft"], text],
  // A link that puts it right, in an alert or a banner.
  ["link", statuses.map((status) => `${status}-soft`), text],
  ["link-hover", statuses.map((status) => `${status}-soft`), text],
  ["link-hover", surfaces, text],
  ["primary-foreground", ["primary", "primary-hover", "primary-active"], text],
  ["primary-soft-foreground", ["primary-soft"], text],
  ["secondary-foreground", ["secondary", "secondary-hover", "secondary-active"], text],
  ["destructive-foreground", ["destructive", "destructive-hover", "destructive-active"], text],
  ...statuses.flatMap((status): typeof pairs => [
    [status, [...surfaces, `${status}-soft`], text],
    [`${status}-foreground`, [status], text],
  ]),
  ["sidebar-foreground", ["sidebar", "sidebar-accent"], text],
  ["sidebar-accent-foreground", ["sidebar", "sidebar-accent"], text],
  ["sidebar-primary-foreground", ["sidebar-primary"], text],

  ["input", surfaces, cue],
  ["ring", [...surfaces, ...statuses.map((status) => `${status}-soft`)], cue],
  ["primary", surfaces, cue],
  ["destructive", surfaces, cue],
  ["sidebar-ring", ["sidebar", "sidebar-accent"], cue],
  ["sidebar-primary", ["sidebar", "sidebar-accent"], cue],
];
