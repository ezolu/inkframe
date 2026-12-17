import { Card, Grid, Stack } from "@ezolu/inkframe-react";

const beds = [
  { crop: "Tomatoes", state: "Ready to pick" },
  { crop: "Beans", state: "Growing" },
  { crop: "Carrots", state: "Growing" },
  { crop: "Lettuce", state: "Ready to pick" },
  { crop: "Courgettes", state: "Growing" },
];

export default function Example() {
  return (
    <Grid render={<ul role="list" />} style={{ font: "400 14px/20px var(--ink-font-body)" }}>
      {beds.map(({ crop, state }) => (
        <Card key={crop} render={<li />}>
          <Stack gap={1}>
            <strong style={{ fontWeight: 600 }}>{crop}</strong>
            <span>{state}</span>
          </Stack>
        </Card>
      ))}
    </Grid>
  );
}
