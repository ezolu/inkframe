// The person's settings. Saving them asks no server and keeps nothing: a real app
// sends the form to its own, and says so once it has answered.
import {
  Button,
  Divider,
  Field,
  Form,
  Heading,
  Input,
  Link,
  Stack,
  Switch,
  Text,
  useToast,
} from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import account from "../app/account.json" with { type: "json" };
import { Said, useTitle, useWords } from "./language.ts";
import { Preferences, show, Signed } from "./parts.tsx";

const Prototype =
  import.meta.env.MODE === "prototype"
    ? (await import("./disclosure-prototype.tsx")).DisclosurePrototype
    : null;

function Settings(): ReactElement {
  const t = useWords();
  const showToast = useToast();
  return (
    <Stack gap={6} className="app-narrow">
      <Stack
        render={
          <Form
            action="index.html"
            onFormSubmit={() =>
              showToast({ status: "success", title: <Said text="Settings saved" /> })
            }
          />
        }
      >
        <Heading level={1}>{t("Your settings")}</Heading>
        <Field label={t("Full name")} messages={{ valueMissing: t("Enter your full name") }}>
          <Input
            name="full-name"
            autoComplete="name"
            defaultValue={account.name}
            required
            size="comfortable"
          />
        </Field>
        {Prototype ? (
          <Prototype />
        ) : (
          <Field
            label={t("Weekly summary")}
            help={t("An email on Mondays with what needs doing in your beds")}
          >
            <Switch name="summary" />
          </Field>
        )}
        <Button type="submit" size="comfortable">
          {t("Save changes")}
        </Button>
      </Stack>
      <Divider />
      <Preferences />
      <Text>
        <Link standalone href="sign-in.html">
          {t("Sign out")}
        </Link>
      </Text>
    </Stack>
  );
}

function Page(): ReactElement {
  useTitle("Your settings");
  return (
    <Signed page="index.html">
      <Settings />
    </Signed>
  );
}

show(<Page />);
