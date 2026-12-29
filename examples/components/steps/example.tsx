import { Button, Stack, Steps, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Steps
      aria-label="Planting carrots"
      style={{ maxWidth: 560 }}
      current={{ id: "sow", label: "Current" }}
      items={[
        {
          id: "prepare",
          title: "Prepare the bed",
          description: "Step 1 of 3, done.",
          done: true,
          body: <Text tone="muted">Remove stones and loosen the soil.</Text>,
        },
        {
          id: "sow",
          title: "Sow the seeds",
          description: "Step 2 of 3, current.",
          body: (
            <Stack align="start" gap={3}>
              <Text>Sprinkle seeds along a shallow groove.</Text>
              <Button>Log sowing</Button>
            </Stack>
          ),
        },
        {
          id: "water",
          title: "Water the bed",
          description: "Step 3 of 3, next.",
          body: <Text tone="muted">Use a fine spray.</Text>,
        },
      ]}
    />
  );
}
