import { Chip, ChipList } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <ChipList aria-label="Interests">
      <li>
        <Chip>Gardening</Chip>
      </li>
      <li>
        <Chip>Seed swaps</Chip>
      </li>
      <li>
        <Chip>Composting</Chip>
      </li>
    </ChipList>
  );
}
