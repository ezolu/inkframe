import { Breadcrumb, Breadcrumbs } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Breadcrumbs aria-label="Breadcrumbs">
      <Breadcrumb href="#garden">Garden</Breadcrumb>
      <Breadcrumb href="#beds">Beds</Breadcrumb>
      <Breadcrumb href="#bed-12">Bed 12</Breadcrumb>
      <Breadcrumb href="#harvest" current>
        Harvest
      </Breadcrumb>
    </Breadcrumbs>
  );
}
