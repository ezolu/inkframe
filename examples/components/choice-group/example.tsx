import { Choice, Radio, RadioGroup } from "@ezolu/inkframe-react";

export default function Example() {
  return (
    <RadioGroup
      label="How should we send it?"
      help="We pack every order by hand"
      name="delivery"
      defaultValue="door"
    >
      <Choice label="To your door" help="In two or three days">
        <Radio value="door" />
      </Choice>
      <Choice label="To a shop near you" help="In one or two days">
        <Radio value="shop" />
      </Choice>
      <Choice label="You collect it">
        <Radio value="collect" />
      </Choice>
    </RadioGroup>
  );
}
