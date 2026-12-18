import { Banner, Link } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Banner
      status="warning"
      title="Your trial ends in 3 days"
      action={
        <Link standalone href="#plan">
          Choose a plan
        </Link>
      }
    >
      Choose a plan to keep your shop open.
    </Banner>
  );
}
