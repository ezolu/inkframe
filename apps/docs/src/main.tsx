import { privatePreview } from "./publication.ts";
// The catalogue: every component that has a record, and every design token.
import {
  AppName,
  AppearanceSwitch,
  Banner,
  SimpleLayout,
  Stack,
  TopNavigation,
  TopNavigationLink,
} from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import "./app.css";
import { release } from "./catalogue.ts";
import { ReleaseMenu } from "./release-menu.tsx";
import { ComponentPage } from "./component-page.tsx";
import { HomePage } from "./home-page.tsx";
import { addressOf, routeOf, type Route } from "./route.ts";
import { ThemePage } from "./theme-page.tsx";
import { TokensPage } from "./tokens-page.tsx";

function Catalogue({ route }: { route: Route }): ReactElement {
  return (
    <SimpleLayout
      navigation={
        <TopNavigation
          aria-label="Catalogue"
          name={<AppName href={addressOf({ page: "home" })}>InkFrame {release}</AppName>}
          end={
            <>
              <ReleaseMenu />
              <AppearanceSwitch />
            </>
          }
        >
          <TopNavigationLink
            href={addressOf({ page: "home" })}
            current={route.page === "home" || route.page === "component"}
          >
            Components
          </TopNavigationLink>
          <TopNavigationLink
            href={addressOf({ page: "tokens", group: "color" })}
            current={route.page === "tokens"}
          >
            Tokens
          </TopNavigationLink>
          <TopNavigationLink href={addressOf({ page: "theme" })} current={route.page === "theme"}>
            Theme
          </TopNavigationLink>
        </TopNavigation>
      }
    >
      <Stack gap={8}>
        {privatePreview(location.origin) && (
          <Banner status="information" title="Private preview">
            This catalogue runs on your own computer. It is not published, and what it shows may
            change before a version is released.
          </Banner>
        )}
        <Page route={route} />
      </Stack>
    </SimpleLayout>
  );
}

function Page({ route }: { route: Route }): ReactElement {
  switch (route.page) {
    case "home":
      return <HomePage />;
    case "component":
      return <ComponentPage name={route.name} />;
    case "tokens":
      return <TokensPage group={route.group} />;
    case "theme":
      return <ThemePage />;
  }
}

createRoot(document.getElementById("root")!).render(<Catalogue route={routeOf(location.search)} />);
