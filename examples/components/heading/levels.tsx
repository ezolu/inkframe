import { Heading } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <div className="grid gap-4">
      <Heading level={1}>Orders</Heading>
      <Heading level={2}>Waiting to be sent</Heading>
      <Heading level={3}>Parcels for tomorrow</Heading>
    </div>
  );
}
