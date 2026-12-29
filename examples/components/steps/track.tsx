import { Steps } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Steps
      layout="track"
      aria-label="Planting carrots"
      current={{ id: "water", label: "Current" }}
      style={{ maxWidth: 560 }}
      items={[
        {
          id: "prepare",
          title: "Prepare the bed",
          description: "Step 1 of 3, skipped.",
          status: "Skipped",
        },
        { id: "sow", title: "Sow the seeds", description: "Step 2 of 3, done.", done: true },
        { id: "water", title: "Water the bed", description: "Step 3 of 3, current." },
      ]}
    />
  );
}
