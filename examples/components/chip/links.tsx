import { Chip, ChipList } from "@ezolu/inkframe-react";
import { CheckIcon, ChevronRightIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <ChipList direction="column" aria-label="Members" style={{ maxWidth: 360 }}>
      <li>
        <Chip render={<a href="#amina" />}>
          <span>Amina Yusuf</span>
          <ChevronRightIcon />
        </Chip>
      </li>
      <li>
        <Chip render={<a href="#tomas" aria-current="page" />}>
          <span>Tomás Reyes · Current</span>
          <CheckIcon />
        </Chip>
      </li>
      <li>
        <Chip render={<a href="#lena" />}>
          <span>Lena Park</span>
          <ChevronRightIcon />
        </Chip>
      </li>
    </ChipList>
  );
}
