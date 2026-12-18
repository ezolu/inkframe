// A screen of a made-up app in the theme being built, in a frame of its own, so
// that the theme's styles reach this screen alone and not the catalogue around it.
// The builder hands the styles over in this tab; nothing is sent anywhere.
import {
  Alert,
  AppName,
  Badge,
  Button,
  Card,
  Field,
  Grid,
  Heading,
  Input,
  Link,
  SimpleLayout,
  Stack,
  StatCard,
  Switch,
  Table,
  Text,
  TopNavigation,
  TopNavigationLink,
} from "@ezolu/inkframe-react";
import { type ReactElement, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./preview.css";
import { type Screen, themeKey, type Worn } from "./theme-builder.ts";

const asked = new URLSearchParams(location.search);
const screen: Screen = asked.get("screen") === "entry" ? "entry" : "app";
const appearance = asked.get("appearance") === "dark" ? "dark" : "light";
const root = document.documentElement;
root.dataset.inkAppearance = appearance;
// A change to this tab's storage, such as the builder's, has InkFrame's script read
// the catalogue's Light or Dark again; this frame keeps the one it shows.
addEventListener("storage", () => (root.dataset.inkAppearance = appearance));

const styles = document.createElement("style");
document.head.append(styles);

function worn(): Worn {
  const kept = sessionStorage.getItem(themeKey);
  return kept ? (JSON.parse(kept) as Worn) : { name: "", css: "" };
}

function Frame(): ReactElement {
  const [theme, setTheme] = useState(worn);
  useEffect(() => {
    // The builder says when the theme has changed, from the page around this frame.
    const changed = (event: MessageEvent) => {
      if (event.origin === location.origin && event.data === themeKey) setTheme(worn());
    };
    addEventListener("message", changed);
    return () => removeEventListener("message", changed);
  }, []);
  useEffect(() => {
    styles.textContent = theme.css;
    root.dataset.themed = "";
  }, [theme.css]);
  const name = theme.name.trim() || "Your app";
  return screen === "app" ? <AppScreen name={name} /> : <EntryScreen name={name} />;
}

/** The parts an app has most: its navigation, numbers, a table, a form and messages. */
function AppScreen({ name }: { name: string }): ReactElement {
  return (
    <SimpleLayout
      navigation={
        <TopNavigation aria-label="Main" name={<AppName href="#start">{name}</AppName>}>
          <TopNavigationLink href="#beds" current>
            Beds
          </TopNavigationLink>
          <TopNavigationLink href="#members">Members</TopNavigationLink>
          <TopNavigationLink href="#settings">Settings</TopNavigationLink>
        </TopNavigation>
      }
    >
      <Stack gap={6}>
        <Heading level={1}>Beds</Heading>
        <Grid>
          <StatCard label="Members" value="1,284" detail={<Badge status="success">Up 12%</Badge>} />
          <StatCard
            label="Unpaid"
            value="£3,410.50"
            detail={<Badge status="warning">9 overdue</Badge>}
          />
        </Grid>
        <Alert status="information" title="Seeds arrive on Friday">
          <Link href="#seeds">See what is coming</Link>
        </Alert>
        <Table aria-label="Beds">
          <thead>
            <tr>
              <th scope="col">Bed</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <Link href="#bed-1">North bed</Link>
              </th>
              <td>
                <Badge status="success">Sown</Badge>
              </td>
            </tr>
            <tr>
              <th scope="row">
                <Link href="#bed-2">Herb spiral</Link>
              </th>
              <td>
                <Badge>Resting</Badge>
              </td>
            </tr>
          </tbody>
        </Table>
        <Stack render={<form onSubmit={(event) => event.preventDefault()} />}>
          <Field label="Full name">
            <Input name="full-name" defaultValue="Amina Yusuf" />
          </Field>
          <Field label="Weekly summary" help="An email on Mondays with what needs doing">
            <Switch name="summary" defaultChecked />
          </Field>
          <Stack direction="row" gap={2}>
            <Button type="submit">Save changes</Button>
            <Button variant="quiet">Cancel</Button>
          </Stack>
        </Stack>
      </Stack>
    </SimpleLayout>
  );
}

/** The name and logo on the page's own ground, as on a card that signs a person in. */
function EntryScreen({ name }: { name: string }): ReactElement {
  return (
    <Card className="catalogue-entry">
      <Stack render={<form onSubmit={(event) => event.preventDefault()} />}>
        <AppName>{name}</AppName>
        <Heading level={1}>Sign in</Heading>
        <Field label="Email address">
          <Input name="email" type="email" defaultValue="amina@example.com" />
        </Field>
        <Button type="submit">Sign in</Button>
        <Text>
          <Link standalone href="#recover">
            Forgotten your password?
          </Link>
        </Text>
      </Stack>
    </Card>
  );
}

createRoot(document.getElementById("root")!).render(<Frame />);
