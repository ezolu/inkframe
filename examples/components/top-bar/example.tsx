import { AppName, IconButton, TopBar } from "@ezolu/inkframe-react";
import { SearchIcon } from "@ezolu/inkframe-react/icons";

export default function Example() {
  return (
    <TopBar>
      <AppName href="#start">Tansy Lane</AppName>
      <IconButton aria-label="Search">
        <SearchIcon />
      </IconButton>
    </TopBar>
  );
}
