import { Button, Menu, MenuItem, MenuSeparator } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <Menu trigger={<Button variant="quiet">Bed actions</Button>}>
      <MenuItem>Rename</MenuItem>
      <MenuItem>Move</MenuItem>
      <MenuItem>Mulch</MenuItem>
      <MenuSeparator />
      <MenuItem variant="destructive">Delete</MenuItem>
    </Menu>
  );
}
