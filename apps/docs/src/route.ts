// Which page the address asks for. Each page is index.html with a query, so that
// the catalogue is plain files that any server can serve, and a link to a page
// keeps whatever else its query says, such as how a preview is shown.

export type Route =
  | { page: "home" }
  | { page: "component"; name: string }
  | { page: "tokens"; group: string }
  | { page: "theme" };

export function routeOf(search: string): Route {
  const asked = new URLSearchParams(search);
  const name = asked.get("component");
  if (name) return { page: "component", name };
  const group = asked.get("tokens");
  if (group) return { page: "tokens", group };
  if (asked.has("theme")) return { page: "theme" };
  return { page: "home" };
}

/** The address of a page, from any other page of the catalogue. */
export function addressOf(route: Route): string {
  switch (route.page) {
    case "home":
      return "./";
    case "component":
      return `?${new URLSearchParams({ component: route.name })}`;
    case "tokens":
      return `?${new URLSearchParams({ tokens: route.group })}`;
    case "theme":
      return "?theme";
  }
}
