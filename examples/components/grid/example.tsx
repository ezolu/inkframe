import { Card, Grid, Stack, Text } from "@ezolu/inkframe-react";

const beds = [
  { crop: "Tomatoes", state: "Ready to pick" },
  { crop: "Beans", state: "Growing" },
  { crop: "Carrots", state: "Growing" },
  { crop: "Lettuce", state: "Ready to pick" },
  { crop: "Courgettes", state: "Growing" },
];

export default function Example() {
  return (
    <Grid render={<ul role="list" />}>
      {beds.map(({ crop, state }) => (
        <Card key={crop} render={<li />}>
          <Stack gap={1}>
            <Text>
              <strong>{crop}</strong>
            </Text>
            <Text>{state}</Text>
          </Stack>
        </Card>
      ))}
    </Grid>
  );
}
