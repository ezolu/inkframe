import { Pagination } from "@ezolu/inkframe-react";

export default function Example() {
  return <Pagination aria-label="Pages" page={1} pages={3} link={(page) => `#page-${page}`} />;
}
