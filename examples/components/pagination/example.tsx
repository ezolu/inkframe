import { Pagination } from "@ezolu/inkframe-react";

export default function Example() {
  return <Pagination aria-label="Pages" page={6} pages={12} link={(page) => `#page-${page}`} />;
}
