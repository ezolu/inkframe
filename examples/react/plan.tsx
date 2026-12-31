// The garden's plan and what it has paid. All of it is made up: no card is asked
// for, and no payment service is called.
import { Badge, Button, Card, Grid, Heading, Stack, Table, Text } from "@ezolu/inkframe-react";
import { CheckIcon } from "@ezolu/inkframe-react/icons";
import { type ReactElement, useState } from "react";
import billing from "../app/billing.json" with { type: "json" };
import { useTitle, useWords } from "./language.ts";
import { show, Signed } from "./parts.tsx";
import "../app/plan.css";

const plans = [
  { name: "Window box", amount: "£2.00", capacity: "Up to 8 members" },
  { name: billing.plan, amount: billing.next.amount, capacity: "Up to 40 members" },
  { name: "Orchard", amount: "£12.00", capacity: "Up to 100 members" },
] as const;

function Plan(): ReactElement {
  const [current, setCurrent] = useState<(typeof plans)[number]>(plans[1]);
  const t = useWords();
  useTitle("Plan and billing");
  return (
    <Signed page="plan.html">
      <Stack gap={6}>
        <Heading level={1}>{t("Plan and billing")}</Heading>
        <Text tone="muted">
          {t("This is an example: no card is asked for and nothing is charged.")}
        </Text>
        <Stack>
          <Heading level={2} size="section">
            {t("Compare plans")}
          </Heading>
          <Grid render={<ul role="list" />} className="plans">
            {plans.map((plan, index) => (
              <Card
                key={plan.name}
                render={<Stack render={<li />} align="start" justify="between" gap={2} />}
                tabIndex={-1}
                aria-current={plan === current || undefined}
              >
                <Stack gap={2}>
                  <Heading level={3} id={`plan-${index}`}>
                    <bdi>{plan.name}</bdi>
                  </Heading>
                  <Text>
                    <strong className="ink-heading" data-size="section">
                      <bdi dir="ltr">{plan.amount}</bdi>
                    </strong>{" "}
                    {t("a month")}
                  </Text>
                  <Text size="small" tone="muted">
                    {t(plan.capacity)}
                  </Text>
                </Stack>
                {plan === current ? (
                  <Stack render={<strong />} className="plan-current" direction="row" gap={1}>
                    <CheckIcon />
                    {t("Current")}
                  </Stack>
                ) : (
                  <Button
                    variant="quiet"
                    size="comfortable"
                    id={`choose-${index}`}
                    aria-labelledby={`choose-${index} plan-${index}`}
                    onClick={(event) => {
                      event.currentTarget.closest("li")?.focus({ preventScroll: true });
                      setCurrent(plan);
                    }}
                  >
                    {t("Choose")}
                  </Button>
                )}
              </Card>
            ))}
          </Grid>
          <Text render={<Stack render={<p />} direction="row" gap={2} />} role="status">
            <span>{t("Next payment")}</span> <bdi dir="ltr">{current.amount}</bdi>
            <bdi dir="ltr">{billing.next.date}</bdi>
          </Text>
        </Stack>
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

show(<Plan />);
