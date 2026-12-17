import { Choice, Radio, RadioGroup } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <RadioGroup label="How should we send it?" name="delivery" defaultValue="door" disabled>
      <Choice label="To your door">
        <Radio value="door" />
      </Choice>
      <Choice label="To a shop near you">
        <Radio value="shop" />
      </Choice>
    </RadioGroup>
  );
}
