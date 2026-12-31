// The garden's plan and what it has paid. All of it is made up: no card is asked
// for, and no payment service is called.
import { Badge, Grid, Heading, Stack, StatCard, Table, Text } from "@ezolu/inkframe-react";
import type { ReactElement } from "react";
import billing from "../app/billing.json" with { type: "json" };
import { useTitle, useWords } from "./language.ts";
import { show, Signed } from "./parts.tsx";

function Plan(): ReactElement {
  const t = useWords();
  useTitle("Plan and billing");
  return (
    <Signed page="plan.html">
      <Stack gap={6}>
        <Heading level={1}>{t("Plan and billing")}</Heading>
        <Grid>
          <StatCard
            label={t("Plan")}
            value={<bdi>{billing.plan}</bdi>}
            detail={t("Up to 40 members")}
          />
          <StatCard
            label={t("Next payment")}
            value={<bdi dir="ltr">{billing.next.amount}</bdi>}
            detail={<bdi dir="ltr">{billing.next.date}</bdi>}
          />
        </Grid>
        <Text tone="muted">
          {t("This is an example: no card is asked for and nothing is charged.")}
        </Text>
        <Heading level={2} size="section">
          {t("Invoices")}
        </Heading>
        <Table aria-label={t("Invoices")}>
          <thead>
            <tr>
              <th scope="col">{t("Date")}</th>
              <th scope="col" data-numeric>
                {t("Amount")}
              </th>
              <th scope="col">{t("Status")}</th>
            </tr>
          </thead>
          <tbody>
            {billing.invoices.map((invoice) => (
              <tr key={invoice.date}>
                <td>
                  <bdi dir="ltr">{invoice.date}</bdi>
                </td>
                <td data-numeric>
                  <bdi dir="ltr">{invoice.amount}</bdi>
                </td>
                <td>
                  <Badge status="success">{t("Paid")}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Stack>
    </Signed>
  );
}

if (import.meta.env.MODE === "prototype") {
  const { CurrentPlanPrototype } = await import("./current-plan-prototype.tsx");
  show(
    <Signed page="plan.html">
      <CurrentPlanPrototype />
    </Signed>,
  );
} else {
  show(<Plan />);
}
