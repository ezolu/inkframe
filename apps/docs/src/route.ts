// Downloadable catalogues keep query addresses. The published site also has
// static directories, each with a base pointing to its release.
export const guides = {
  "getting-started": "Get started",
  "getting-started/html": "Install for HTML",
  "getting-started/react": "Install for React",
  showcase: "Showcase",
  starters: "Starters",
};
export type Guide = keyof typeof guides;
export type Route =
  | { page: "home" }
  | { page: "component"; name: string }
  | { page: "tokens"; group: string }
  | { page: "theme" }
  | { page: "guide"; slug: Guide };

export function routeOf(search: string): Route {
  const asked = new URLSearchParams(search);
  const name = asked.get("component");
  if (name) return { page: "component", name };
  const group = asked.get("tokens");
  if (group) return { page: "tokens", group };
  if (asked.has("theme")) return { page: "theme" };
  const slug = asked.get("guide");
  if (slug && Object.hasOwn(guides, slug)) return { page: "guide", slug: slug as Guide };
  return { page: "home" };
}
export function queryOf(route: Route) {
  switch (route.page) {
    case "home":
      return "./";
    case "component":
      return "?" + new URLSearchParams({ component: route.name });
    case "tokens":
      return "?" + new URLSearchParams({ tokens: route.group });
    case "theme":
      return "?theme";
    case "guide":
      return "?" + new URLSearchParams({ guide: route.slug });
  }
}
export function directory(route: Route) {
  switch (route.page) {
    case "home":
      return "";
    case "component":
      return "components/" + encodeURIComponent(route.name);
    case "tokens":
      return "tokens/" + encodeURIComponent(route.group);
    case "theme":
      return "theme-builder";
    case "guide":
      return route.slug;
  }
}
export function addressOf(route: Route) {
  if (typeof location !== "undefined" && location.origin === "https://inkframe.ezolu.com") {
    const slug = directory(route);
    return slug ? slug + "/" : "./";
  }
  return queryOf(route);
}
export function currentRoute() {
  return routeOf(document.documentElement.dataset.route || location.search);
}
export function releaseUrl() {
  const url = new URL(document.baseURI);
  const params = new URLSearchParams(location.search);
  for (const [name, value] of new URLSearchParams(document.documentElement.dataset.route))
    params.set(name, value);
  url.search = params.toString();
  return url;
}
