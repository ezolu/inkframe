// What more than one page of the app has.
import {
  AppearanceSwitch,
  AppName,
  AuthLayout,
  Field,
  Input,
  Select,
  Stack,
  TopBar,
} from "@ezolu/inkframe-react";
import { type ReactElement, type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import account from "../app/account.json" with { type: "json" };
import theme from "../theme/theme.json" with { type: "json" };
import { type Language, pick, useLanguage, useWords } from "./language.ts";
import "./app.css";
import "../theme/theme.css";

export function show(page: ReactElement): void {
  createRoot(document.getElementById("root")!).render(<StrictMode>{page}</StrictMode>);
}

/** As long as a server may take to answer. */
export function answer(): Promise<void> {
  return new Promise((answered) => setTimeout(answered, 600));
}

/** A page for who is not in yet. */
export function Entry({ end, children }: { end?: ReactNode; children: ReactNode }): ReactElement {
  return (
    <AuthLayout
      topBar={
        <TopBar>
          <AppName>{theme.name}</AppName>
          {end}
        </TopBar>
      }
    >
      {children}
    </AuthLayout>
  );
}

export interface EmailProps {
  autoComplete: "username" | "email";
  defaultValue?: string;
  /** Ready to be typed over from the start. */
  selected?: boolean;
}

export function Email({ autoComplete, defaultValue, selected }: EmailProps): ReactElement {
  const t = useWords();
  return (
    <Field
      label={t("Email address")}
      help={
        <>
          {t("In this example:")} <bdi dir="ltr">{account.email}</bdi>
        </>
      }
      messages={{
        valueMissing: t("Enter your email address"),
        typeMismatch: t("Enter a full email address, with an @ and what comes after it"),
      }}
    >
      <Input
        name="email"
        type="email"
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        required
        size="comfortable"
        ref={selected ? selectAll : undefined}
      />
    </Field>
  );
}

const selectAll = (input: HTMLInputElement | null) => input?.select();

/** The language and the appearance, which a person may need before they are in. */
export function Preferences(): ReactElement {
  const t = useWords();
  const language = useLanguage();
  return (
    <Stack direction="row" justify="between" align="end">
      <Field label={t("Language")}>
        <Select
          autoComplete="off"
          value={language}
          onChange={(event) => pick(event.currentTarget.value as Language)}
        >
          <option value="en" lang="en">
            English
          </option>
          <option value="ar" lang="ar">
            العربية
          </option>
          <option value="ur" lang="ur">
            اردو
          </option>
        </Select>
      </Field>
      <AppearanceSwitch
        aria-label={t("Appearance")}
        labels={{ light: t("Light"), dark: t("Dark"), system: t("System") }}
      />
    </Stack>
  );
}
