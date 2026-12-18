import { MenuItem, SplitButton } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <SplitButton
      aria-label="Saving"
      menuLabel="More ways to save"
      menu={
        <>
          <MenuItem>Save as a copy</MenuItem>
          <MenuItem>Save as a template</MenuItem>
        </>
      }
    >
      Save
    </SplitButton>
  );
}
