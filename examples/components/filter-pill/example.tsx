import { Button, FilterPill } from "@ezolu/inkframe-react";

const statuses = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "owing", label: "Owing" },
];

export default function Example() {
  return (
    <form action="">
      <FilterPill label="Status" name="status" options={statuses}>
        <Button type="submit">Apply</Button>
      </FilterPill>
    </form>
  );
}
