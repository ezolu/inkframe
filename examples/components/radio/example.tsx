import { Choice, Radio, RadioGroup } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <RadioGroup label="Glaze" name="glaze">
      <Choice label="Matte">
        <Radio value="matte" />
      </Choice>
      <Choice label="Glossy">
        <Radio value="glossy" />
      </Choice>
    </RadioGroup>
  );
}
