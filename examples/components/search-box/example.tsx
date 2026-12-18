import { SearchBox } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <form role="search" aria-label="Members" action="">
      <SearchBox name="q" aria-label="Search members" />
    </form>
  );
}
