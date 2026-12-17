// The first steps of someone new: one question, which can be skipped.
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Choice,
  Form,
  Heading,
  Stack,
} from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import { useTitle, useWords } from "./language.ts";
import { Entry, show } from "./parts.tsx";

function Welcome(): ReactElement {
  const t = useWords();
  useTitle("Welcome to the garden");
  return (
    <Entry
      end={
        <a className="ink-button" data-variant="quiet" href="index.html">
          {t("Skip")}
        </a>
      }
    >
      <Stack gap={6} render={<Form action="index.html" />}>
        <Heading level={1}>{t("Welcome to the garden")}</Heading>
        <CheckboxGroup
          label={t("What should we remind you of?")}
          name="remind"
          defaultValue={["watering"]}
        >
          <Choice label={t("Watering")}>
            <Checkbox value="watering" />
          </Choice>
          <Choice label={t("Sowing")} help={t("When the soil is warm enough for a seed you have")}>
            <Checkbox value="sowing" />
          </Choice>
          <Choice label={t("Visits")}>
            <Checkbox value="visits" />
          </Choice>
        </CheckboxGroup>
        <Button type="submit" size="comfortable">
          {t("Continue")}
        </Button>
      </Stack>
    </Entry>
  );
}

show(<Welcome />);
