import { PageNavigation, PageNavigationLink } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <PageNavigation aria-label="Bed 12">
      <PageNavigationLink href="#overview">Overview</PageNavigationLink>
      <PageNavigationLink href="#gardeners" current>
        Gardeners
      </PageNavigationLink>
    </PageNavigation>
  );
}
