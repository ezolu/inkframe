import { Alert, Link } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Alert
      status="error"
      title="Payment failed"
      action={
        <Link standalone href="#card">
          Update card
        </Link>
      }
    >
      The card ending 4242 was declined.
    </Alert>
  );
}
