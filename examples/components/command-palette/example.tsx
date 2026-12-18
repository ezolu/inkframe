import { CommandPalette } from "@ezolu/inkframe-react";

const commands = [
  { value: "new-bed", label: "New bed" },
  { value: "sow", label: "Sow seeds" },
  { value: "water", label: "Water every bed" },
  { value: "harvest", label: "Record a harvest" },
  { value: "settings", label: "Open settings" },
];

export default function Example() {
  return (
    <CommandPalette
      label="Commands"
      searchLabel="Search commands"
      commands={commands}
      onCommand={() => {}}
    />
  );
}
