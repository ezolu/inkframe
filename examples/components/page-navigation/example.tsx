import { PageNavigation, PageNavigationLink } from "@ezolu/inkframe-react";
import {
  LayoutGridIcon,
  SproutIcon,
  DropletsIcon,
  NotebookPenIcon,
  ListChecksIcon,
  UsersIcon,
} from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <PageNavigation aria-label="Bed 12">
      <PageNavigationLink href="#overview">
        <LayoutGridIcon />
        Overview
      </PageNavigationLink>
      <PageNavigationLink href="#planting">
        <SproutIcon />
        Planting
      </PageNavigationLink>
      <PageNavigationLink href="#watering">
        <DropletsIcon />
        Watering
      </PageNavigationLink>
      <PageNavigationLink href="#notes">
        <NotebookPenIcon />
        Notes
      </PageNavigationLink>
      <PageNavigationLink href="#tasks">
        <ListChecksIcon />
        Tasks
      </PageNavigationLink>
      <PageNavigationLink href="#gardeners" current>
        <UsersIcon />
        Gardeners
      </PageNavigationLink>
    </PageNavigation>
  );
}
