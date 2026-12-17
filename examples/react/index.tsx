// Where a person comes once they are in. The rest of the app is not made yet.
import {
  AppName,
  Button,
  Container,
  Divider,
  Field,
  Form,
  Heading,
  Input,
  Link,
  Stack,
  Text,
} from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import account from "../app/account.json" with { type: "json" };
import theme from "../theme/theme.json" with { type: "json" };
import { useTitle, useWords } from "./language.ts";
import { Preferences, show } from "./parts.tsx";

function Settings(): ReactElement {
  const t = useWords();
  useTitle("Your settings");
  return (
    <Container size="narrow">
      <Stack gap={8}>
        <header>
          <AppName>{theme.name}</AppName>
        </header>
        <main>
          <Stack gap={6}>
            <Stack render={<Form action="index.html" />}>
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
        </main>
      </Stack>
    </Container>
  );
}

show(<Settings />);
