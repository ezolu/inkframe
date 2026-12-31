import { Badge, Button, Card, Grid, Heading, Stack } from "@ezolu/inkframe-react";

export default function Current() {
  return (
    <Grid render={<ul role="list" />}>
      <Card render={<li />}>
        <Stack direction="row" justify="between" gap={2}>
          <Heading level={2} size="part">
            Spring
          </Heading>
          <Button variant="quiet">View spring</Button>
        </Stack>
      </Card>
      <Card render={<li />} aria-current="true">
        <Stack direction="row" justify="between" gap={2}>
          <Heading level={2} size="part">
            Summer
          </Heading>
          <Badge>Current</Badge>
        </Stack>
      </Card>
    </Grid>
  );
}
