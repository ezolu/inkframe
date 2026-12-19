import { catalogueTitle } from "./publication.ts";
import { Card, Grid, Heading, Link, Stack, Text } from "@ezolu/inkframe-react";
import { type ReactElement, useEffect } from "react";
import { records } from "./catalogue.ts";
import { addressOf } from "./route.ts";

/** Every component, with what it is for. */
export function HomePage(): ReactElement {
  useEffect(() => {
    document.title = catalogueTitle(location.origin);
  }, []);
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Heading level={1}>Components</Heading>
        <Text tone="muted">
          Each one in HTML and in React, with the examples that the checks run, ready to try and to
          copy.
        </Text>
      </Stack>
      <Grid render={<ul role="list" aria-label="Components" />}>
        {records.map((record) => (
          <Card key={record.name} render={<li />}>
            <Stack gap={1}>
              <Heading level={2} size="part">
                <Link href={addressOf({ page: "component", name: record.name })}>
                  {record.name}
                </Link>
              </Heading>
              <Text tone="muted">{record.use}</Text>
            </Stack>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}
