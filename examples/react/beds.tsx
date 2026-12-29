// The first screen of someone new, before the garden has given them a bed.
import { EmptyState, Heading, Stack } from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import { useTitle, useWords } from "./language.ts";
import { show, Signed } from "./parts.tsx";

function Beds(): ReactElement {
  const t = useWords();
  useTitle("Beds");
  return (
    <Signed page="beds.html">
      <Stack gap={6}>
        <Heading level={1}>{t("Beds")}</Heading>
        <EmptyState
          title={t("No beds yet")}
          action={
            <a className="ink-button" data-variant="quiet" href="members.html">
              {t("See who gardens here")}
            </a>
          }
        >
          {t("When the garden gives you a bed, it appears here with what grows in it.")}
        </EmptyState>
      </Stack>
    </Signed>
  );
}

if (import.meta.env.MODE === "prototype") {
  const { PageNavigationPrototype } = await import("./page-navigation-prototype.tsx");
  show(
    <Signed page="beds.html">
      <PageNavigationPrototype />
    </Signed>,
  );
} else {
  show(<Beds />);
}
