import { Choice, Radio, RadioGroup } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <RadioGroup label="Glaze" name="glaze" defaultValue="glossy">
      <Choice label="Matte">
        <Radio value="matte" disabled />
      </Choice>
      <Choice label="Glossy">
        <Radio value="glossy" disabled />
      </Choice>
    </RadioGroup>
  );
}
