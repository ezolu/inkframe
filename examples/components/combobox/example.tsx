import { Combobox, Field } from "@ezolu/inkframe-react";

const herbs = [
  "Basil",
  "Chives",
  "Coriander",
  "Dill",
  "Mint",
  "Parsley",
  "Rosemary",
  "Sage",
  "Thyme",
];

export default function Example() {
  return (
    <Field label="Herb">
      <Combobox
        name="herb"
        options={herbs}
        noResultsLabel="No herb has that name"
        resultLabel="{count} herb"
        resultsLabel="{count} herbs"
      />
    </Field>
  );
}
