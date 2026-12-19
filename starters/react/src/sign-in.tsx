// Signs in with the one account of this example. No server is asked, and nothing is
// kept: a real app sends the form to its own.
import {
  Button,
  Checkbox,
  Divider,
  Field,
  Form,
  Heading,
  Input,
  Link,
  Stack,
  Text,
} from "@ezolu/inkframe-react";
import { type ReactElement, useMemo, useState } from "react";
import account from "../app/account.json" with { type: "json" };
import { useTitle, useWords, type Words } from "./language.ts";
import { answer, Email, Entry, Preferences, show } from "./parts.tsx";

function SignIn(): ReactElement {
  const t = useWords();
  useTitle("Sign in");
  /** What is wrong, kept in English, so that it follows when the person changes the language. */
  const [errors, setErrors] = useState<{ password?: Words }>({});
  // The form takes the focus to a field when it is given other errors, so only then.
  const said = useMemo(() => errors.password && { password: t(errors.password) }, [errors, t]);
  const [loading, setLoading] = useState(false);

  async function signIn({ email, password }: Record<string, unknown>): Promise<void> {
    setLoading(true);
    await answer();
    setLoading(false);
    if (email === account.email && password === account.password) location.assign("welcome.html");
    else setErrors({ password: "This email address and password do not go together" });
  }

  return (
    <Entry>
      <Stack gap={6}>
        <Stack
          render={
            <Form
              method="post"
              errors={said}
              onFormSubmit={(values) => void signIn(values)}
              // Either of them may be what was wrong.
              onChange={() => errors.password && setErrors({})}
            />
          }
        >
          <Heading level={1}>{t("Sign in")}</Heading>
          <Text tone="muted">{t("Fill in both fields to see your beds and your seeds.")}</Text>
          <Email autoComplete="username" />
          <Field
            label={t("Password")}
            help={
              <>
                {t("In this example:")} <bdi dir="ltr">{account.password}</bdi>
              </>
            }
            messages={{ valueMissing: t("Enter your password") }}
          >
            <Input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              size="comfortable"
            />
          </Field>
          <Field label={t("Keep me signed in")}>
            <Checkbox name="remember" />
          </Field>
          <Button
            type="submit"
            size="comfortable"
            loading={loading}
            loadingLabel={t("Signing you in")}
          >
            {t("Sign in")}
          </Button>
          <Text>
            <Link standalone href="recover.html">
              {t("Forgotten your password?")}
            </Link>
          </Text>
        </Stack>
        <Divider />
        <Preferences />
      </Stack>
    </Entry>
  );
}

show(<SignIn />);
