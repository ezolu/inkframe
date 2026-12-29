import { Steps, Text } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Steps
      aria-label="Planting carrots"
      style={{ maxWidth: 560 }}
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
          description: "Step 2 of 3, done.",
          done: true,
          body: <Text tone="muted">Sprinkle seeds along a shallow groove.</Text>,
        },
        {
          id: "water",
          title: "Water the bed",
          description: "Step 3 of 3, done.",
          done: true,
          body: <Text tone="muted">Use a fine spray.</Text>,
        },
      ]}
    />
  );
}
